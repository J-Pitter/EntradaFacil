const estilos = {
  activo: 'bg-exito-fondo text-exito-texto',
  inactivo: 'bg-aviso-fondo text-aviso-texto',
  morado: 'bg-primario-suave text-primario',
  peligro: 'bg-peligro-fondo text-peligro',
};

export default function Badge({ tipo = 'activo', children }) {
  return (
    <span
      className={`inline-flex h-[22px] items-center rounded-full px-2.5 text-[11px] font-semibold ${estilos[tipo] || estilos.activo}`}
    >
      {children}
    </span>
  );
}
