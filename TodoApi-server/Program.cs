using Microsoft.AspNetCore.Builder;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using TodoApi;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

var  AllowAll = "_AllowAll";
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy(name: AllowAll,
                      policy  =>
                      {
                          policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
                      });
});

builder.Services.AddDbContext<ToDoDbContext>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseCors(AllowAll);
app.UseAuthentication();
app.UseAuthorization();

app.UseSwagger();
app.UseSwaggerUI();

app.MapGet("/", () => "Hello World!");

app.MapGet("/items", (ToDoDbContext db) => db.Items.ToList()).RequireAuthorization();
app.MapPost("/items",(ToDoDbContext db,Item item) =>{
    db.Items.Add(item);
    db.SaveChanges();
    return item;
}).RequireAuthorization();
app.MapPut("/items/{id}", (ToDoDbContext db,Item item,int id) =>
{
    var res=db.Items.Find(id);
    if(res==null)
        return Results.NotFound();
    res.IsComplete=item.IsComplete;
    db.SaveChanges();
    return Results.Ok(res);
}).RequireAuthorization();

app.MapDelete("/items/{id}", (ToDoDbContext db,int id) =>
{
    var res=db.Items.Find(id);
    if(res==null)
        return Results.NotFound();
    db.Items.Remove(res);
    db.SaveChanges();
    return Results.Ok(res);
}).RequireAuthorization();
app.MapPost("/register", (ToDoDbContext db, User user) =>
{
    if (db.Users.Any(u => u.Username == user.Username))
        return Results.Conflict("Username already exists");
    db.Users.Add(user);
    db.SaveChanges();
    return Results.Ok();
});

app.MapPost("/login", (ToDoDbContext db, User user) =>
{
    var found = db.Users.FirstOrDefault(u =>
        u.Username == user.Username && u.Password == user.Password);
    if (found == null)
        return Results.Unauthorized();

    var claims = new[]
    {
        new Claim("id", found.Id.ToString()),
        new Claim(ClaimTypes.Name, found.Username)
    };
    var key = new SymmetricSecurityKey(
        Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]));
    var token = new JwtSecurityToken(
        issuer: builder.Configuration["Jwt:Issuer"],
        audience: builder.Configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.Now.AddHours(1),
        signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

    return Results.Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token) });
});

app.Run();
