import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEvent, useEventCRUD } from '../../hooks/useEvents';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import SectionWrapper from '../../components/layout/SectionWrapper';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { formatDateTime, formatDate } from '../../utils/formatDate';

export default function EventDetailSection() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const { event, loading, rsvp, cancelRsvp } = useEvent(id, user?._id);
  const { remove } = useEventCRUD();
  const { addToast } = useUIStore();
  const navigate = useNavigate();
  const [rsvpLoading, setRsvpLoading] = useState(false);

  if (loading) {
    return (
      <SectionWrapper>
        <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
      </SectionWrapper>
    );
  }

  if (!event) {
    return (
      <SectionWrapper>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <p className="text-white/50">Event not found</p>
          <Link to="/events" className="text-sm text-white/40 hover:text-white transition-colors font-mono">Back to events</Link>
        </div>
      </SectionWrapper>
    );
  }

  const isPast = new Date(event.event_datetime) < new Date();
  const isRegistered = event.is_registered;
  const isDeadlinePassed = new Date(event.registration_deadline) < new Date();
  const canEdit = user?.role === 'admin' || user?._id === event.created_by;

  const handleRSVP = async () => {
    if (!user) { addToast('Please login to RSVP', 'error'); return; }
    if (isDeadlinePassed) { addToast('Registration deadline has passed', 'error'); return; }
    setRsvpLoading(true);
    try {
      if (isRegistered) {
        await cancelRsvp();
        addToast('RSVP cancelled', 'info');
      } else {
        await rsvp();
        addToast('RSVP confirmed!', 'success');
      }
    } catch {
      addToast('Failed to update RSVP', 'error');
    } finally {
      setRsvpLoading(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Link className="group inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors font-mono" to="/events">
            <span>&larr;</span> Back to Events
          </Link>
        </div>

        {event.cover_image && (
          <div className="aspect-[21/9] overflow-hidden rounded-lg border border-white/[0.06] mb-8">
            <img src={event.cover_image} alt={event.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <Badge>{isPast ? 'Past Event' : 'Upcoming'}</Badge>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">{event.registration_count} attending</span>
              {canEdit && (
                <div className="flex gap-2 ml-auto">
                  <Button variant="outline" size="sm" onClick={() => navigate(`/events/${id}/edit`)}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={async () => {
                    if (!confirm('Delete this event?')) return;
                    try {
                      await remove(event._id);
                      addToast('Event deleted', 'success');
                      navigate('/events');
                    } catch { addToast('Failed to delete event', 'error'); }
                  }}>Delete</Button>
                </div>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-4">{event.title}</h1>
            <p className="text-white/60 leading-relaxed whitespace-pre-line">{event.description}</p>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Date & Time</p>
              <p className="font-display font-bold text-white">{formatDateTime(event.event_datetime)}</p>
            </div>
            <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Location</p>
              <p className="font-display font-bold text-white">{event.location}</p>
            </div>
            <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Attending</p>
              <p className="font-display font-bold text-white">{event.registration_count ?? 0}</p>
            </div>
            <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Created</p>
              <p className="text-sm text-white">{formatDate(event.created_at)}</p>
            </div>
            <div className="p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/40 mb-1">Registration Deadline</p>
              <p className={`text-sm font-display font-bold ${isDeadlinePassed ? 'text-red-400' : 'text-white'}`}>
                {formatDateTime(event.registration_deadline)}
                {isDeadlinePassed && <span className="text-xs ml-2">(Closed)</span>}
              </p>
            </div>

            {!isPast && !isDeadlinePassed && user && (
              <Button
                onClick={handleRSVP}
                loading={rsvpLoading}
                variant={isRegistered ? 'outline' : 'solid'}
                fullWidth
              >
                {isRegistered ? 'Cancel RSVP' : 'RSVP Now'}
              </Button>
            )}

            {!isPast && isDeadlinePassed && (
              <p className="text-xs text-red-400 text-center py-2 rounded-lg border border-white/[0.06]">Registration deadline has passed</p>
            )}

            {isPast && (
              <p className="text-xs text-white/40 text-center py-2 rounded-lg border border-white/[0.06]">This event has ended</p>
            )}

            {!user && !isPast && (
              <Link to="/login" className="block text-center text-sm text-white/40 hover:text-white rounded-lg border border-white/[0.06] py-2 transition-colors">
                Login to RSVP
              </Link>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
