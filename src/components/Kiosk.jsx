import { useEffect, useRef, useState } from "react";
import { SERVICES } from "../config";
import { aheadOf, countWaiting } from "../lib/queue";
import { fmtTime } from "../lib/format";
import Icon from "./Icon";

export default function Kiosk({ state, actions }) {
  const [ticket, setTicket] = useState(null);
  const ticketRef = useRef(null);

  useEffect(() => {
    if (ticket && ticketRef.current) {
      ticketRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [ticket]);

  const take = (serviceId) => setTicket(actions.issue(serviceId));

  const ahead = ticket ? aheadOf(state, ticket) : 0;
  const svcColor = ticket
    ? SERVICES.find((s) => s.id === ticket.service)?.color
    : null;

  return (
    <section className="animate-fade">
      <h2 className="text-2xl font-bold tracking-tight mb-1">
        Welcome — please select a service
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mb-7 text-sm">
        Take a ticket and watch the display board for your number.
      </p>

      <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
        {SERVICES.map((svc) => (
          <button
            key={svc.id}
            className="service-card"
            style={{ borderLeftColor: svc.color }}
            onClick={() => take(svc.id)}
          >
            <Icon name="arrow" size={18} className="go" />
            <span className="prefix" style={{ background: svc.color }}>
              {svc.prefix}
            </span>
            <h3>{svc.name}</h3>
            <div className="waiting">
              <Icon name="users" size={14} />
              {countWaiting(state, svc.id)} waiting
            </div>
          </button>
        ))}
      </div>

      {ticket && (
        // Keyed on ticket id so re-taking a ticket re-triggers the flash animation.
        <div key={ticket.id} ref={ticketRef} className="ticket animate-flash">
          <div className="accent" style={{ background: svcColor }} />
          <div className="cat" style={{ color: svcColor }}>
            {ticket.serviceName}
          </div>
          <div className="num">{ticket.id}</div>
          <div className="meta">Issued {fmtTime(ticket.createdAt)}</div>
          <div className="ahead">
            {ahead === 0
              ? "You're next in line for this service"
              : ahead + (ahead === 1 ? " person" : " people") + " ahead of you"}
          </div>
          <div className="tear" />
          <div className="barcode" />
          <div className="scan">{ticket.id}</div>
        </div>
      )}
    </section>
  );
}
