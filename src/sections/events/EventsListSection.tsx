import { Link } from 'react-router-dom';
import { useEvents } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';

function getDateParts(dateStr: string) {
  const d = new Date(dateStr);
  return {
    day: d.getDate(),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    time: d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
}

export default function EventsListSection() {
  const { events, loading } = useEvents();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  if (loading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  const now = new Date();
  const upcoming = events.filter((e) => new Date(e.event_datetime) >= now);
  const past = events.filter((e) => new Date(e.event_datetime) < now);
  const nextEvent = upcoming[0];
  const nextDate = nextEvent ? getDateParts(nextEvent.event_datetime) : null;
  const otherEvents = [...upcoming.slice(1), ...past];

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Header */}
        <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4">Community</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">Events</h1>
            <p className="text-white/40 text-sm font-mono mt-1">{upcoming.length} upcoming · {past.length} past</p>
          </div>
          {isAdmin && (
            <Link
              to="/events/new"
              className="bg-white text-black px-5 py-2 text-sm font-display font-medium hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300"
            >
              + New Event
            </Link>
          )}
        </div>

        {events.length === 0 ? (
          <div className="text-center py-20 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="text-white/50">No events scheduled</p>
          </div>
        ) : (
          <>
            {/* Next Event — Hero Banner */}
            {nextEvent && nextDate && (
              <div className="mb-10">
                <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-6">Next Up</p>
                <Link
                  to={`/events/${nextEvent._id}`}
                  className="group relative overflow-hidden rounded-lg border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 block"
                >
                  {nextEvent.cover_image ? (
                    <div className="aspect-[2/1] sm:aspect-[3/1] overflow-hidden">
                      <img src={nextEvent.cover_image} alt={nextEvent.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  ) : (
                    <div className="aspect-[2/1] sm:aspect-[3/1] bg-gradient-to-br from-white/[0.04] to-transparent" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
                  <div className="absolute inset-0 flex items-center p-6 sm:p-10">
                    <div className="flex items-start gap-5 sm:gap-8">
                      {/* Date Block */}
                      <div className="flex-shrink-0 text-center border border-white/[0.12] rounded-lg px-4 py-3 bg-white/[0.05] backdrop-blur-sm">
                        <p className="font-display text-2xl sm:text-4xl font-black leading-none">{nextDate.day}</p>
                        <p className="font-mono text-[10px] sm:text-xs tracking-[0.2em] text-white/70 mt-1">{nextDate.month}</p>
                      </div>
                      {/* Info */}
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 bg-white/10 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/10 inline-block mb-2">Upcoming</span>
                        <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold mb-2">{nextEvent.title}</h2>
                        <p className="text-sm text-white/50 line-clamp-2 mb-3 max-w-xl hidden sm:block">{nextEvent.description}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-white/40">
                          <span>{nextDate.time}</span>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span>{nextEvent.location}</span>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span>{nextEvent.registration_count} attending</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Other Events — Date-block Cards */}
            {otherEvents.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">All Events</p>
                  <span className="font-mono text-[10px] text-white/30">{otherEvents.length}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {otherEvents.map((event) => {
                    const dp = getDateParts(event.event_datetime);
                    const isPast = new Date(event.event_datetime) < now;
                    return (
                      <Link
                        key={event._id}
                        to={`/events/${event._id}`}
                        className={`group flex gap-4 p-4 sm:p-5 rounded-lg border transition-all duration-300 ${
                          isPast
                            ? 'border-white/[0.04] bg-white/[0.01] opacity-60 hover:opacity-100'
                            : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.12]'
                        }`}
                      >
                        {/* Date Block */}
                        <div className="flex-shrink-0 w-14 text-center border border-white/[0.08] rounded-lg py-2.5 bg-white/[0.03]">
                          <p className="font-display text-lg font-bold leading-none">{dp.day}</p>
                          <p className="font-mono text-[9px] tracking-[0.2em] text-white/50 mt-0.5">{dp.month}</p>
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-display font-bold text-sm group-hover:text-white transition-colors truncate">{event.title}</h3>
                            {isPast && <span className="font-mono text-[9px] text-white/30 flex-shrink-0 uppercase">Past</span>}
                          </div>
                          <p className="text-xs text-white/40 line-clamp-1 mb-2">{event.description}</p>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-white/40">
                            <span>{event.location}</span>
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            <span>{event.registration_count} attending</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </SectionWrapper>
  );
}
