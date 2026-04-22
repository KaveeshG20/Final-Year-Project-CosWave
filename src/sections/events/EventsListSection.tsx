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

function IconCalendar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function IconMapPin() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="3.5" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a3.5 3.5 0 010 6.74" />
    </svg>
  );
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
  const nextEvent = upcoming[0] || null;
  const upcomingList = upcoming.slice(0, 4);

  return (
    <SectionWrapper>
      <div className="py-8 space-y-8">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 p-6 sm:p-8">
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-violet-500/12 via-transparent to-cyan-500/12" />
          <div className="relative">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-3 flex items-center gap-2">
              <span className="text-violet-300"><IconCalendar /></span>
              Community
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">Events</h1>
                <p className="text-white/45 text-sm font-mono mt-2">{upcoming.length} upcoming · {past.length} past</p>
              </div>
              {isAdmin && (
                <Link
                  to="/events/new"
                  className="bg-white text-black px-5 py-2 text-sm font-display font-semibold hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300"
                >
                  + New Event
                </Link>
              )}
            </div>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-20 rounded-xl border border-white/10 bg-white/2">
            <p className="text-white/50">No events scheduled</p>
          </div>
        ) : (
          <>
            {nextEvent && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Link
                  to={`/events/${nextEvent._id}`}
                  className="lg:col-span-2 group relative overflow-hidden rounded-2xl border border-white/10 bg-white/2 min-h-[260px]"
                >
                  {nextEvent.cover_image ? (
                    <img src={nextEvent.cover_image} alt={nextEvent.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-white/8 to-transparent" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25" />
                  <div className="relative h-full p-6 sm:p-8 flex flex-col justify-end">
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70 mb-3">Next Event</span>
                    <h2 className="font-display text-2xl sm:text-3xl font-black mb-2">{nextEvent.title}</h2>
                    <p className="text-sm text-white/55 line-clamp-2 max-w-2xl mb-3">{nextEvent.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-white/55">
                      <span className="flex items-center gap-1"><IconMapPin /> {nextEvent.location}</span>
                      <span className="w-1 h-1 rounded-full bg-white/25" />
                      <span className="flex items-center gap-1"><IconUsers /> {nextEvent.registration_count} attending</span>
                    </div>
                  </div>
                </Link>

                <div className="rounded-2xl border border-white/10 bg-white/2 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45 mb-4">Upcoming Timeline</p>
                  <div className="space-y-3">
                    {upcomingList.map((event) => {
                      const dp = getDateParts(event.event_datetime);
                      return (
                        <Link
                          key={event._id}
                          to={`/events/${event._id}`}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/3 p-3 hover:bg-white/6 transition-colors"
                        >
                          <div className="w-11 text-center rounded-lg border border-white/10 bg-white/4 py-2">
                            <p className="font-display text-base font-bold leading-none">{dp.day}</p>
                            <p className="font-mono text-[9px] tracking-[0.2em] text-white/50 mt-1">{dp.month}</p>
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold truncate">{event.title}</p>
                            <p className="font-mono text-[10px] text-white/45 truncate">{dp.time}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-white/2 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45">Past Events</p>
                <span className="font-mono text-[10px] text-white/30">{past.length}</span>
              </div>
              {past.length === 0 ? (
                <p className="text-sm text-white/45">No past events yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {past.map((event) => {
                    const dp = getDateParts(event.event_datetime);
                    return (
                      <Link
                        key={event._id}
                        to={`/events/${event._id}`}
                        className="group rounded-xl border border-white/8 bg-white/2 p-4 hover:bg-white/4 transition-colors"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 text-center rounded-lg border border-white/10 bg-white/4 py-2">
                            <p className="font-display text-lg font-bold leading-none">{dp.day}</p>
                            <p className="font-mono text-[9px] tracking-[0.2em] text-white/50 mt-1">{dp.month}</p>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-display text-sm font-bold truncate">{event.title}</h3>
                              <span className="font-mono text-[9px] uppercase text-white/30 border border-white/10 px-1.5 py-0.5 rounded">Past</span>
                            </div>
                            <p className="text-xs text-white/45 line-clamp-1 mb-2">{event.description}</p>
                            <div className="flex items-center gap-2 text-[10px] font-mono text-white/45">
                              <span className="flex items-center gap-1"><IconMapPin /> {event.location}</span>
                              <span className="w-1 h-1 rounded-full bg-white/25" />
                              <span>{event.registration_count}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </SectionWrapper>
  );
}
