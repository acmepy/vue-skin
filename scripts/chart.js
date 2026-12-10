class TextCharts {
  // 1. Gráfico de Barras
  static bar(datos, anchoMax = 30) {
    const max = Math.max(...datos.map(d => d.value));
    return datos.map(d => {
      const len = Math.round((d.value / max) * anchoMax);
      const barra = `<span style="color:${d.color || 'inherit'}">${'█'.repeat(len)}</span>`;
      return `${d.label.padEnd(12)} | ${barra} ${d.value}`;
    }).join('\n');
  }

  // 2. Gráfico de Pastel / Dona (Dona si radioInterno > 0)
  static circle(datos, radio = 7, radioInterno = 0) {
    const total = datos.reduce((acc, d) => acc + d.value, 0);
    let anguloAcum = 0;
    const sectores = datos.map(d => {
      const inicio = anguloAcum;
      anguloAcum += (d.value / total) * 2 * Math.PI;
      return { ...d, inicio, fin: anguloAcum };
    });

    let salida = '';
    for (let y = -radio; y <= radio; y++) {
      let linea = '';
      for (let x = -radio * 2; x <= radio * 2; x++) {
        // x / 2 compensa que los caracteres son el doble de altos que anchos
        const dist = Math.sqrt((x / 2) ** 2 + y ** 2);
        
        if (dist <= radio && dist >= radioInterno) {
          let angulo = Math.atan2(y, x / 2) + Math.PI;
          const s = sectores.find(sec => angulo >= sec.inicio && angulo <= sec.fin) || sectores[0];
          linea += `<span style="color:${s.color || 'inherit'}">${s.char || '█'}</span>`;
        } else {
          linea += ' ';
        }
      }
      salida += linea + '\n';
    }

    const leyenda = datos.map(d => 
      `<span style="color:${d.color || 'inherit'}">[${d.char || '█'}]</span> ${d.label} (${Math.round((d.value/total)*100)}%)`
    ).join('  ');

    return salida + '\n' + leyenda;
  }
}

// --- EJEMPLO DE USO ---
const misDatos = [
  { label: 'Ventas', value: 50, char: '█', color: '#4ade80' },
  { label: 'Marketing', value: 30, char: '▓', color: '#60a5fa' },
  { label: 'Soporte', value: 20, char: '░', color: '#f87171' }
];

// En tu HTML debes tener: <pre id="chart"></pre>
const el = document.getElementById('chart');

// el.innerHTML = TextCharts.bar(misDatos);
// el.innerHTML = TextCharts.circle(misDatos, 7, 0); // Pie (radio interno 0)
el.innerHTML = TextCharts.circle(misDatos, 7, 3.5);   // Dona (radio interno 3.5)
