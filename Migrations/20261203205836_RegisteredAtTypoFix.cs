using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AzureLibrary.Migrations
{
    /// <inheritdoc />
    public partial class RegisteredAtTypoFix : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "RegisteretAt",
                table: "Users",
                newName: "RegisteredAt");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "RegisteredAt",
                table: "Users",
                newName: "RegisteretAt");
        }
    }
}
