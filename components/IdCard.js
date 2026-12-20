'use client';
import { useRef } from 'react';
import { SITE } from '../lib/site';
import { mrz } from '../lib/mrz';
import { Chip, Contactless, Engraving, Flag } from './IdParts';

const MRZ = mrz({ number: 'DEVSECOPS', date: '2706', nationality: 'FRA', surname: 'Bazoge-Coville', given: 'Franck' });

const Field = ({ fr, en, children }) => (
  <div><dt><span><span lang="fr">{fr}</span> / </span>{en}</dt><dd>{children}</dd></div>
);

/**
 * A DevSecOps ID in the size of a real card (85.6 × 54 mm). It is not a copy of an official document: no state emblem, no state name.
 * Moving the pointer tilts it a little, so the light moves over the plastic and the hologram changes colour.
 */
export default function IdCard() {
  const card = useRef(null);
  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    card.current.style.setProperty('--x', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    card.current.style.setProperty('--y', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const rest = () => ['--x', '--y'].forEach((v) => card.current.style.removeProperty(v));

  return (
    <div className="idwrap" onPointerMove={tilt} onPointerLeave={rest}>
      <article className="idcard" ref={card} aria-label="DevSecOps ID card">
        <header className="idcard__top">
          <Flag />
          <p>DevSecOps ID</p>
          <Contactless />
        </header>
        <div className="idcard__photo">
          {SITE.photo ? <img src={SITE.photo} alt={SITE.name} loading="lazy" /> : <Engraving />}
        </div>
        <dl className="idcard__fields">
          <Field fr="Nom" en="Surname">Bazoge-Coville</Field>
          <Field fr="Prénom" en="Given name">Franck</Field>
          <Field fr="Fonction" en="Role">Engineering student, CY Tech</Field>
          <Field fr="Nationalité" en="Nationality">FRA</Field>
          <Field fr="Disponible" en="Available">06 2027</Field>
        </dl>
        <div className="idcard__side" aria-hidden="true">
          <Chip />
          <div className="idcard__holo" />
        </div>
        <p className="idcard__mrz" aria-hidden="true">{MRZ.map((l) => <span key={l}>{l}</span>)}</p>
      </article>
    </div>
  );
}
