# Formato de un plan de estudios (un archivo .json por carrera y versión)

```json
{
  "carrera": {
    "nombre": "Ingeniería Mecánica",
    "universidad": "Universidad Nacional de Colombia",
    "universidad_corta": "UNAL",
    "pais": "Colombia",
    "sede": "Medellín",
    "facultad": "Facultad de Minas",
    "slug": "ing-mecanica-medellin",
    "plan": "texto libre: acuerdo, código SNIES/plan o nombre de la malla",
    "version": "2026-borrador",
    "estado": "borrador",
    "periodo": "semestre",
    "fuente": "URL del documento oficial",
    "creditos_totales": 180,
    "semestres_plan": 10,
    "componentes": { "F": 45, "P": 99, "L": 36 },
    "tipologias": { "F": "Fundamentación", "P": "Formación profesional", "L": "Libre elección", "*": "Plan de estudios" },
    "creditos_por_semestre_pdf": [19, 18, 21, 19, 17, 17, 15, 21, 18, 15]
  },
  "aviso": "texto corto que se muestra arriba (opcional)",
  "materias": [
    {
      "id": "3010434",
      "nombre": "Estática",
      "creditos": 3,
      "semestre_sugerido": 3,
      "tipologia": "P",
      "componente": "Mecánica y diseño",
      "prerrequisitos": ["1000019-M", { "o": ["A1", "A2"] }],
      "correquisitos": ["3010417"],
      "avance": [ { "c": "F", "p": 40 }, { "c": "*", "p": 60 } ],
      "nota": "dato por confirmar o discrepancia entre fuentes"
    }
  ],
  "bolsas": [
    { "id": "libre", "nombre": "Libre elección", "tipologia": "L", "creditos_requeridos": 36,
      "semestres": { "1": 3, "2": 3, "7": 3, "8": 6, "9": 12, "10": 9 } }
  ]
}
```

## Reglas
- `id`: el código oficial de la asignatura. Único dentro del archivo. Si la fuente no trae código, inventa uno que empiece por `S/C-` y ponle `nota`.
- `prerrequisitos`: lista = TODOS. `{"o": [...]}` = alguno de esos. Vacía si no hay.
- `correquisitos`: se pueden cursar en el mismo período. No bloquean.
- Dos materias que van juntas se habilitan al tiempo, si las dos cumplen lo demás.
- `creditos_min_aprobados`: número de créditos aprobados que exige la materia (opcional).
- `creditos`: puede ser 0 en requisitos de grado que no suman. Explícalo en `nota`.
- `nota`: si contiene «verificar» o «discrepancia», la materia sale marcada como dato por confirmar.
- `avance`: porcentaje de créditos aprobados de un componente (`"c": "F"`) o del plan completo (`"c": "*"`). `p` entre 1 y 100.
- `bolsas`: créditos sin materia fija (libre elección, optativas, electivas). Si la fuente dice en qué semestre van, llena `semestres` y que sumen `creditos_requeridos`.
- `opciones` de una bolsa (opcional): materias entre las que se elige, cada una con `id`, `nombre`, `creditos` y `prerrequisitos`. Solo informan, no suman créditos.
- `semestre_sugerido`: pónlo en TODAS las materias o en NINGUNA. Si no lo pones, la página calcula "niveles".
- `componentes`: créditos exigidos por tipología (incluyendo lo que cubren las bolsas). La suma debe dar `creditos_totales`.
- `periodo`: `semestre`, `cuatrimestre`, `trimestre`, etc.
- `estado`: `borrador` (sin validar contra el original), `comunitario` (cargado por un usuario), `verificado` (revisado contra fuente oficial y sin notas pendientes).
- Nunca inventes un dato. Si la fuente no lo trae, déjalo fuera y explica en `nota`.
