using AutoMapper;
using GamingHub.Api.Data.Dtos.Rooms;
using GamingHub.Api.Data.Dtos.Stations;
using GamingHub.Api.Data.Dtos.Reservations;
using GamingHub.Api.Data.Dtos.Games;
using GamingHub.Api.Data.Entities;

namespace GamingHub.Api.Data
{
    public class GamingHubProfile : Profile
    {
        public GamingHubProfile()
        {
            CreateMap<Room, RoomDto>();
            CreateMap<CreateRoomDto, Room>();
            CreateMap<UpdateRoomDto, Room>();

            CreateMap<Station, StationDto>();
            CreateMap<CreateStationDto, Station>().ForMember(d => d.IsActive, o => o.MapFrom(s => s.IsActive ?? true));
            CreateMap<UpdateStationDto, Station>().ForMember(d => d.IsActive, o => o.MapFrom(s => s.IsActive ?? true));

            CreateMap<Reservation, ReservationDto>()
                .ForCtorParam(nameof(ReservationDto.RoomId), o => o.MapFrom(s => s.Station.RoomId))
                .ForCtorParam(nameof(ReservationDto.StationName), o => o.MapFrom(s => s.Station.Name))
                .ForCtorParam(nameof(ReservationDto.RoomName), o => o.MapFrom(s => s.Station.Room.Name))
                .ForCtorParam(nameof(ReservationDto.UserName), o => o.MapFrom(s => s.User.UserName));

            CreateMap<Game, GameDto>();
            CreateMap<CreateGameDto, Game>();
            CreateMap<UpdateGameDto, Game>();
        }
    }
}
