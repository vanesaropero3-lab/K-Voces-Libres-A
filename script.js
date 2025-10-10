// Variables globales
let preguntaActual = 0;
let respuestasUsuario = [];
let quizCompletado = false;

// Menú móvil
const menuToggle = document.getElementById('mobile-menu');
const navList = document.getElementById('nav-list');

if (menuToggle) {
  menuToggle.addEventListener('click', function() {
    this.classList.toggle('active');
    navList.classList.toggle('active');
  });
}

// Cerrar menú al hacer clic en un enlace (solo móvil)
document.querySelectorAll('#nav-list a').forEach(link => {
  link.addEventListener('click', function() {
    if (window.innerWidth <= 768) {
      menuToggle.classList.remove('active');
      navList.classList.remove('active');
    }
    
    // Marcar enlace activo
    document.querySelectorAll('#nav-list a').forEach(a => a.classList.remove('activo'));
    this.classList.add('activo');
  });
});

// Marcar página activa
function marcarPaginaActiva() {
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('#nav-list a').forEach(link => {
    link.classList.remove('activo');
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('activo');
    }
  });
}

// Mostrar mensaje de gracias en contacto
function mostrarGracias(event) {
  event.preventDefault();
  alert('¡Gracias por tu mensaje! Nos pondremos en contacto contigo pronto.');
  event.target.reset();
}

// Cambiar entre actividades
function mostrarActividad(actividad) {
  document.querySelectorAll('.actividad').forEach(sec => {
    sec.style.display = 'none';
  });
  document.getElementById(actividad).style.display = 'block';
  
  // Actualizar botones activos
  document.querySelectorAll('.menu-interno button').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
}

// SOPA DE LETRAS
const sopaConfig = {
  palabras: {
    igualdad: { palabra: "IGUALDAD", encontrada: false },
    genero: { palabra: "GENERO", encontrada: false },
    feminismo: { palabra: "FEMINISMO", encontrada: false },
    derechos: { palabra: "DERECHOS", encontrada: false },
    respeto: { palabra: "RESPETO", encontrada: false },
     responsabilidad: { palabra: "RESPONSABILIDAD", encontrada: false },
      oportunidades: { palabra: "OPORTUNIDADES", encontrada: false },
       inclusión: { palabra: "INCLUSIÓN", encontrada: false },
        participación: { palabra: "PARTICIPACIÓN", encontrada: false },
         progreso: { palabra: "PROGRESO", encontrada: false },
  },
  gridSize: { rows: 12, cols: 12 },
  palabrasPosiciones: {}
};

function crearSopa() {
  const grid = document.getElementById('grid-sopa');
  grid.innerHTML = '';
  
  const { rows, cols } = sopaConfig.gridSize;
  const letrasGrid = Array(rows).fill().map(() => Array(cols).fill(''));
  const letrasDisponibles = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  
  // Colocar palabras en el grid
  sopaConfig.palabrasPosiciones = {};
  
  for (const [key, { palabra }] of Object.entries(sopaConfig.palabras)) {
    let colocada = false;
    let intentos = 0;
    const maxIntentos = 100;
    
    while (!colocada && intentos < maxIntentos) {
      intentos++;
      
      const direccion = Math.floor(Math.random() * 3);
      const palabraLength = palabra.length;
      
      let fila, columna;
      
      if (direccion === 0) { // Horizontal
        fila = Math.floor(Math.random() * rows);
        columna = Math.floor(Math.random() * (cols - palabraLength));
      } else if (direccion === 1) { // Vertical
        fila = Math.floor(Math.random() * (rows - palabraLength));
        columna = Math.floor(Math.random() * cols);
      } else { // Diagonal
        fila = Math.floor(Math.random() * (rows - palabraLength));
        columna = Math.floor(Math.random() * (cols - palabraLength));
      }
      
      let posicionValida = true;
      const posiciones = [];
      
      for (let i = 0; i < palabraLength; i++) {
        let f, c;
        
        if (direccion === 0) {
          f = fila;
          c = columna + i;
        } else if (direccion === 1) {
          f = fila + i;
          c = columna;
        } else {
          f = fila + i;
          c = columna + i;
        }
        
        if (letrasGrid[f][c] !== '' && letrasGrid[f][c] !== palabra[i]) {
          posicionValida = false;
          break;
        }
        
        posiciones.push({ fila: f, columna: c });
      }
      
      if (posicionValida) {
        for (let i = 0; i < palabraLength; i++) {
          const { fila, columna } = posiciones[i];
          letrasGrid[fila][columna] = palabra[i];
        }
        
        sopaConfig.palabrasPosiciones[key] = {
          posiciones,
          direccion,
          encontrada: false
        };
        
        colocada = true;
      }
    }
  }
  
  // Rellenar celdas vacías
  for (let f = 0; f < rows; f++) {
    for (let c = 0; c < cols; c++) {
      if (letrasGrid[f][c] === '') {
        letrasGrid[f][c] = letrasDisponibles[Math.floor(Math.random() * letrasDisponibles.length)];
      }
    }
  }
  
  // Crear el grid HTML
  grid.style.gridTemplateColumns = `repeat(${cols}, 30px)`;
  
  for (let f = 0; f < rows; f++) {
    for (let c = 0; c < cols; c++) {
      const celda = document.createElement("div");
      celda.classList.add("cell");
      celda.dataset.fila = f;
      celda.dataset.columna = c;
      celda.textContent = letrasGrid[f][c];
      celda.addEventListener("click", () => seleccionarCelda(celda));
      grid.appendChild(celda);
    }
  }
}

function seleccionarCelda(celda) {
  celda.classList.toggle("selected");
  verificarSeleccion();
}

function verificarSeleccion() {
  const celdasSeleccionadas = Array.from(document.querySelectorAll('#grid-sopa .cell.selected'));
  
  for (const [key, palabraInfo] of Object.entries(sopaConfig.palabrasPosiciones)) {
    if (palabraInfo.encontrada) continue;
    
    const todasSeleccionadas = palabraInfo.posiciones.every(pos => {
      return celdasSeleccionadas.some(celda => {
        return parseInt(celda.dataset.fila) === pos.fila && 
               parseInt(celda.dataset.columna) === pos.columna;
      });
    });
    
    if (todasSeleccionadas && celdasSeleccionadas.length === palabraInfo.posiciones.length) {
      palabraInfo.encontrada = true;
      sopaConfig.palabras[key].encontrada = true;
      
      palabraInfo.posiciones.forEach(pos => {
        const celda = document.querySelector(
          `#grid-sopa .cell[data-fila="${pos.fila}"][data-columna="${pos.columna}"]`
        );
        if (celda) {
          celda.classList.remove("selected");
          celda.classList.add("found");
        }
      });
      
      document.getElementById(key).style.textDecoration = "line-through";
      document.getElementById('mensaje-sopa').textContent = `¡Encontrada la palabra "${sopaConfig.palabras[key].palabra.toLowerCase()}"!`;
      
      const todasEncontradas = Object.values(sopaConfig.palabras).every(p => p.encontrada);
      if (todasEncontradas) {
        document.getElementById('mensaje-sopa').textContent = "¡Felicidades! Has encontrado todas las palabras.";
      }
      
      celdasSeleccionadas.forEach(c => c.classList.remove("selected"));
    }
  }
}

// QUIZ
const preguntas = [
  {
    pregunta: "¿Qué significa igualdad de género?",
    opciones: [
      "Que hombres y mujeres sean idénticos",
      "Que hombres y mujeres tengan los mismos derechos, responsabilidades y oportunidades",
      "Que las mujeres tengan más derechos que los hombres",
      "Que los hombres dominen a las mujeres"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué es el feminismo?",
    opciones: [
      "Un movimiento para que las mujeres dominen a los hombres",
      "La lucha por la igualdad de derechos entre hombres y mujeres",
      "Un movimiento solo para mujeres",
      "Una ideología política"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué es la brecha salarial de género?",
    opciones: [
      "La diferencia de salario entre personas de diferentes países",
      "La diferencia de salario entre hombres y mujeres por el mismo trabajo",
      "La diferencia de salario entre jóvenes y adultos",
      "La diferencia de salario entre personas con diferente nivel educativo"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué es la violencia de género?",
    opciones: [
      "Cualquier tipo de violencia física",
      "Violencia que se ejerce contra las mujeres por el hecho de ser mujeres",
      "Violencia que solo ocurre en el hogar",
      "Violencia entre personas del mismo sexo"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué es el empoderamiento femenino?",
    opciones: [
      "Que las mujeres tengan poder sobre los hombres",
      "Proceso por el cual las mujeres ganan autonomía y capacidad de decisión",
      "Que las mujeres ocupen todos los puestos de poder",
      "Un movimiento político exclusivo"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué son los estereotipos de género?",
    opciones: [
      "Ideas fijas sobre cómo deben comportarse hombres y mujeres",
      "Leyes que regulan el comportamiento de los géneros",
      "Documentos oficiales sobre igualdad",
      "Estadísticas sobre diferencias de género"
    ],
    respuesta: 0
  },
  {
    pregunta: "¿Qué es la sororidad?",
    opciones: [
      "Hermandad entre mujeres en la lucha por la igualdad",
      "Un tipo de organización empresarial",
      "Un movimiento religioso",
      "Una teoría económica"
    ],
    respuesta: 0
  },
  {
    pregunta: "¿Qué es el techo de cristal?",
    opciones: [
      "Barreras invisibles que limitan el ascenso laboral de las mujeres",
      "Un tipo de arquitectura feminista",
      "La falta de ventanas en los edificios",
      "Un término de marketing"
    ],
    respuesta: 0
  },
  {
    pregunta: "¿Qué es la conciliación laboral y familiar?",
    opciones: [
      "Que las mujeres dejen de trabajar para cuidar a la familia",
      "Equilibrio entre vida laboral y personal para hombres y mujeres",
      "Que las empresas den permisos solo a las mujeres",
      "Un tipo de contrato laboral"
    ],
    respuesta: 1
  },
  {
    pregunta: "¿Qué es la coeducación?",
    opciones: [
      "Educar por separado a niños y niñas",
      "Educar en igualdad eliminando estereotipos de género",
      "Educación solo para mujeres",
      "Un método de enseñanza alternativo"
    ],
    respuesta: 1
  }
];

function mostrarPregunta() {
  if (quizCompletado) return;
  
  document.getElementById("pregunta-actual").textContent = `${preguntaActual + 1} de ${preguntas.length}`;
  document.getElementById("pregunta").textContent = preguntas[preguntaActual].pregunta;
  
  const opcionesContainer = document.getElementById("opciones");
  opcionesContainer.innerHTML = '';
  
  preguntas[preguntaActual].opciones.forEach((opcion, index) => {
    const opcionElement = document.createElement("div");
    opcionElement.classList.add("opcion");
    opcionElement.textContent = opcion;
    opcionElement.addEventListener("click", () => seleccionarRespuesta(index));
    
    if (respuestasUsuario[preguntaActual] === index) {
      opcionElement.classList.add("seleccionada");
    }
    
    opcionesContainer.appendChild(opcionElement);
  });
  
  // Actualizar texto del botón
  const siguienteBtn = document.getElementById("siguiente-btn");
  siguienteBtn.textContent = preguntaActual === preguntas.length - 1 ? "Finalizar" : "Siguiente";
  
  // Deshabilitar el botón si no hay respuesta seleccionada
  siguienteBtn.disabled = respuestasUsuario[preguntaActual] === undefined;
}
  
  
  document.getElementById("siguiente-btn").textContent = 
    preguntaActual === preguntas.length - 1 ? "Finalizar" : "Siguiente";

function seleccionarRespuesta(index) {
  respuestasUsuario[preguntaActual] = index;
  mostrarPregunta();
  
  // Habilitar el botón "Siguiente"
  document.getElementById("siguiente-btn").disabled = false;
}

function siguientePregunta() {
  // Verificar si hay una respuesta seleccionada para la pregunta actual
  if (respuestasUsuario[preguntaActual] === undefined) {
    alert("Por favor selecciona una respuesta antes de continuar.");
    return;
  }

  if (preguntaActual < preguntas.length - 1) {
    preguntaActual++;
    mostrarPregunta();
  } else {
    finalizarQuiz();
  }
}

function finalizarQuiz() {
  quizCompletado = true;
  
  let correctas = 0;
  respuestasUsuario.forEach((respuesta, index) => {
    if (respuesta === preguntas[index].respuesta) {
      correctas++;
    }
  });
  
  const porcentaje = Math.round((correctas / preguntas.length) * 100);
  let mensaje = "";
  
  if (porcentaje >= 80) {
    mensaje = "¡Excelente! Demuestras un gran conocimiento sobre igualdad de género.";
  } else if (porcentaje >= 60) {
    mensaje = "Buen trabajo, pero puedes mejorar. Sigue aprendiendo sobre este tema importante.";
  } else {
    mensaje = "Te recomendamos estudiar más sobre igualdad de género.";
  }
  
  document.getElementById("resultado").textContent = 
    `Obtuviste ${correctas} de ${preguntas.length} correctas (${porcentaje}%). ${mensaje}`;
  document.getElementById("siguiente-btn").style.display = "none";
}

// Inicialización al cargar la página
document.addEventListener("DOMContentLoaded", function() {
  marcarPaginaActiva();
  
  // Configurar formulario de contacto
  const formContacto = document.getElementById('form-contacto');
  if (formContacto) {
    formContacto.addEventListener('submit', mostrarGracias);
  }
  
  // Crear actividades
  if (document.getElementById('grid-sopa')) {
    crearSopa();
  }
  
  if (document.getElementById('pregunta')) {
    mostrarPregunta();
  }
});
  // Inicializa EmailJS con tu clave pública
  (function() {
    emailjs.init("PyfXk0fU26eh-WCQA"); // <- tu public key
  })();

  const form = document.getElementById("form-contacto");
  const estado = document.getElementById("mensaje-estado");

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    emailjs.sendForm("service_4pelktv", "template_doqiyrt", this)
      .then(function() {
        estado.textContent = "✅ ¡Mensaje enviado con éxito!";
        estado.style.color = "green";
        form.reset();
      }, function(error) {
        estado.textContent = "❌ Error al enviar. Intenta de nuevo.";
        estado.style.color = "red";
        console.error("EmailJS error:", error);
      });
  });