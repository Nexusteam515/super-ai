// seed-data.js
// Starter curriculum blueprint & sample practice problem for SuperAI

export const COURSES = [
  {
    course_id: "MATH1",
    course_code: "MTH 101",
    title: "Engineering Mathematics I",
    open_resource: {
      name: "OpenStax Calculus Vol 1–3",
      url: "https://openstax.org/subjects/math"
    },
    modules: [
      { id: "MATH1-01", title: "Algebra and functions", topics: "Indices, logarithms, equations, inequalities, functions and graphs" },
      { id: "MATH1-02", title: "Trigonometry and complex numbers", topics: "Trig identities, radians, polar form, Argand diagrams, De Moivre's theorem" },
      { id: "MATH1-03", title: "Matrices and determinants", topics: "Matrix operations, determinants, inverses, simultaneous equations" },
      { id: "MATH1-04", title: "Limits and continuity", topics: "Limits, continuity, foundational calculus concepts" },
      { id: "MATH1-05", title: "Differentiation", topics: "Differentiation rules, implicit differentiation, higher derivatives" },
      { id: "MATH1-06", title: "Applications of differentiation", topics: "Maxima, minima, curve analysis, rates of change" },
      { id: "MATH1-07", title: "Integration", topics: "Indefinite/definite integration, substitution, integration by parts" },
      { id: "MATH1-08", title: "Applications of integration", topics: "Areas, volumes, average values, engineering applications" }
    ]
  },
  {
    course_id: "ELEC1",
    course_code: "EEE 201",
    title: "Applied Electricity I",
    open_resource: {
      name: "MIT OCW 6.002: Circuits and Electronics",
      url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/"
    },
    modules: [
      { id: "ELEC1-01", title: "Electrical fundamentals", topics: "Charge, current, voltage, energy, power, conductors, insulators" },
      { id: "ELEC1-02", title: "DC circuit laws", topics: "Ohm's law, KCL, KVL, series/parallel circuits" },
      { id: "ELEC1-03", title: "DC network analysis", topics: "Nodal analysis, mesh analysis, voltage and current division" },
      { id: "ELEC1-04", title: "Network theorems", topics: "Superposition, Thevenin's, Norton's, maximum power transfer" },
      { id: "ELEC1-05", title: "Capacitors and inductors", topics: "Capacitance, inductance, stored energy, component behaviour" },
      { id: "ELEC1-06", title: "Magnetic circuits & electromagnetism", topics: "Magnetic flux, flux density, Faraday's law, Lenz's law" },
      { id: "ELEC1-07", title: "AC fundamentals", topics: "Sinusoidal waveforms, frequency, phase, RMS, average values, phasors" },
      { id: "ELEC1-08", title: "AC circuit analysis", topics: "Resistance, reactance, impedance, admittance, power factor, RLC circuits" }
    ]
  },
  {
    course_id: "PHYS1",
    course_code: "PHY 101",
    title: "Applied Mechanics / Engineering Physics",
    open_resource: {
      name: "OpenStax University Physics Vol 1",
      url: "https://openstax.org/details/books/university-physics-volume-1"
    },
    modules: [
      { id: "PHYS1-01", title: "Physical quantities & measurement", topics: "SI units, dimensions, significant figures, errors" },
      { id: "PHYS1-02", title: "Scalars and vectors", topics: "Vector representation, components, dot and cross product" },
      { id: "PHYS1-03", title: "Linear motion", topics: "Displacement, velocity, acceleration, equations of motion" },
      { id: "PHYS1-04", title: "Projectile and circular motion", topics: "Trajectories, angular velocity, centripetal acceleration" },
      { id: "PHYS1-05", title: "Newtonian mechanics", topics: "Newton's laws, free-body diagrams, friction, tension, inclined planes" },
      { id: "PHYS1-06", title: "Work, energy and power", topics: "Work-energy theorem, kinetic/potential energy, conservation" },
      { id: "PHYS1-07", title: "Momentum & rotational dynamics", topics: "Impulse, momentum conservation, torque, moment of inertia" },
      { id: "PHYS1-08", title: "Properties of matter & thermal physics", topics: "Elasticity, stress, strain, viscosity, heat, thermodynamics" }
    ]
  },
  {
    course_id: "PROG1",
    course_code: "CSC 102",
    title: "Computer Programming (Python / C)",
    open_resource: {
      name: "Harvard CS50P / CS50x",
      url: "https://cs50.harvard.edu/python/"
    },
    modules: [
      { id: "PROG-01", title: "Computing fundamentals", topics: "Algorithms, flowcharts, pseudocode, binary representation" },
      { id: "PROG-02", title: "Environment and syntax", topics: "IDEs, compilers/interpreters, variables, data types, I/O" },
      { id: "PROG-03", title: "Operators and expressions", topics: "Arithmetic, relational, and logical operators" },
      { id: "PROG-04", title: "Conditional statements", topics: "if, if-else, nested conditions, switch/match" },
      { id: "PROG-05", title: "Iteration and loops", topics: "for loops, while loops, nested loops, control" },
      { id: "PROG-06", title: "Functions & modular programming", topics: "Parameters, return values, scope, code reuse" },
      { id: "PROG-07", title: "Data structures & file handling", topics: "Arrays/lists, strings, dictionaries, files" },
      { id: "PROG-08", title: "Debugging & engineering projects", topics: "Error handling, testing, numerical computation" }
    ]
  }
];

export const SAMPLE_PRACTICE_QUESTIONS = [
  {
    question_id: "ELEC1-08-Q001",
    course_id: "ELEC1",
    course_code: "EEE 201",
    module_id: "ELEC1-08",
    topic: "Series RLC Circuit Impedance",
    question_type: "calculation",
    difficulty: "medium",
    source_type: "ai_generated",
    question_text: "A series RLC circuit consists of a $R = 30\\,\\Omega$ resistor, an inductor with inductive reactance $X_L = 80\\,\\Omega$, and a capacitor with capacitive reactance $X_C = 40\\,\\Omega$, connected to a $200\\,\\mathrm{V}$ RMS AC supply. Calculate the total impedance $Z$ and the RMS current $I$ flowing through the circuit.",
    given_data: ["R = 30 Ω", "X_L = 80 Ω", "X_C = 40 Ω", "V_rms = 200 V"],
    required: ["Total impedance Z", "RMS current I"],
    steps: [
      {
        step_number: 1,
        heading: "Find net reactance",
        explanation: "Subtract capacitive reactance from inductive reactance because they act in opposite phase.",
        expression: "X = X_L - X_C = 80\\,\\Omega - 40\\,\\Omega = 40\\,\\Omega"
      },
      {
        step_number: 2,
        heading: "Calculate impedance magnitude",
        explanation: "Combine resistance and net reactance using the Pythagorean theorem for AC impedance.",
        expression: "|Z| = \\sqrt{R^2 + X^2} = \\sqrt{30^2 + 40^2} = 50\\,\\Omega"
      },
      {
        step_number: 3,
        heading: "Calculate RMS current",
        explanation: "Apply Ohm's law for AC circuits using RMS voltage and impedance magnitude.",
        expression: "I = \\frac{V_{\\mathrm{rms}}}{|Z|} = \\frac{200\\,\\mathrm{V}}{50\\,\\Omega} = 4\\,\\mathrm{A}"
      }
    ],
    final_answer: "|Z| = 50 Ω, I = 4 A",
    common_mistakes: [
      "Adding X_L and X_C instead of subtracting them",
      "Forgetting to take the square root of R^2 + X^2",
      "Using peak voltage instead of RMS voltage"
    ],
    status: "approved"
  }
];
