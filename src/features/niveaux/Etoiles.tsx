export function Etoiles({ nombre }: { nombre: number }) {
  return (
    <span className="etoiles">
      <span aria-hidden="true">{'★'.repeat(nombre)}{'☆'.repeat(3 - nombre)}</span>
      <span className="cache">{nombre} {nombre > 1 ? 'étoiles' : 'étoile'} sur 3</span>
    </span>
  );
}
