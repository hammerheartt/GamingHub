using GamingHub.Api.Data.Dtos.Games;
using GamingHub.Api.Data.Dtos.Stations;
using GamingHub.Api.Data.Entities;

namespace GamingHub.Api.Data.Dtos.Rooms
{
    public record RoomDetailsDto(
        int Id, string Name, RoomType Type, string? Description, decimal HourlyRate,
        int StationCount, int ActiveStationCount,
        IEnumerable<GameDto> Games,
        IEnumerable<StationDto> Stations);
}