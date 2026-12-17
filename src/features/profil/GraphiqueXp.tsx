import { useEffect, useRef, useState } from 'react';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';

/** Se redessine au changement de thème : les couleurs viennent des variables CSS. */
export function GraphiqueXp({ semaines }: { semaines: { semaine: string; xp: number }[] }) {
  const zone = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const courte = (jour: string) => jour.slice(5).split('-').reverse().join('/');

  useEffect(() => {
    const observateur = new MutationObserver(() => setTheme(document.documentElement.dataset.theme));
    observateur.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    const element = zone.current!;
    const couleur = (nom: string) => getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
    const axe = { stroke: couleur('--discret'), grid: { stroke: couleur('--bord') }, ticks: { stroke: couleur('--bord') } };
    const graphique = new uPlot(
      {
        width: element.clientWidth,
        height: 180,
        legend: { show: false },
        cursor: { show: false },
        scales: { x: { time: false, range: [-0.5, semaines.length - 0.5] }, y: { range: (_u, _min, max) => [0, Math.max(100, max ?? 0)] } },
        axes: [
          { ...axe, splits: () => semaines.map((_, i) => i).filter((i) => i % 2 === 1), values: (_u, v) => v.map((i) => courte(semaines[i]!.semaine)) },
          { ...axe, size: 45 },
        ],
        series: [{}, { stroke: couleur('--accent'), fill: couleur('--accent'), paths: uPlot.paths.bars!({ size: [0.6] }), points: { show: false } }],
      },
      [semaines.map((_, i) => i), semaines.map((s) => s.xp)],
      element,
    );
    const redimension = new ResizeObserver(() => graphique.setSize({ width: element.clientWidth, height: 180 }));
    redimension.observe(element);
    return () => {
      redimension.disconnect();
      graphique.destroy();
    };
  }, [semaines, theme]);

  return (
    <div className="carte">
      <div ref={zone} aria-hidden="true" />
      <details>
        <summary>Voir les chiffres</summary>
        <ul>
          {semaines.map((s) => <li key={s.semaine}>Semaine du {courte(s.semaine)} : {s.xp} XP</li>)}
        </ul>
      </details>
    </div>
  );
}
