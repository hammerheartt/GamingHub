using GamingHub.Api.Data.Entities;

namespace GamingHub.Api.Data.Dtos.Reservations
{
    public record ReservationDto(
        int Id, int StationId, int RoomId, string? StationName, string? RoomName,
        string UserId, string? UserName, DateTimeOffset StartTime, DateTimeOffset EndTime,
        decimal TotalPrice, ReservationStatus Status, DateTimeOffset CreatedAt);
}
