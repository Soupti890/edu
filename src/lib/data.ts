export interface Chapter {
  id: string;
  name: string;
  notes: string[];
  dpp: string[];
  // Reserved for future mobile app release (video / live classes)
  // lectures?: { id: string; title: string; hlsUrl: string; durationSec: number }[];
}

export interface Subject {
  name: string;
  chapters: Chapter[];
}

export interface Batch {
  id: string;
  title: string;
  tag: "Enrolled" | "Open";
  desc: string;
  subjects: Subject[];
}

export interface TestQuestion {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface MockTest {
  id: string;
  title: string;
  subjectTag: string;
  durationMinutes: number;
  marking: string;
  questions: TestQuestion[];
}

export interface Notice {
  id: string;
  date: string;
  title: string;
  body: string;
}

export const STUDY_DATA: {
  batches: Batch[];
  tests: MockTest[];
  notices: Notice[];
} = {
  batches: [
    {
      id: "target-12",
      title: "Target 12th + Entrance 2027",
      tag: "Enrolled",
      desc: "Complete chapter-wise notes, daily practice sheets (DPPs), and weekly objective tests.",
      subjects: [
        {
          name: "Physics",
          chapters: [
            {
              id: "phy-electrostatics",
              name: "Electrostatics",
              notes: [
                "Coulomb's Law: F = k·q1·q2 / r², where k = 1 / (4πε₀) ≈ 9 × 10⁹ N·m²/C².",
                "Gauss's Law: Electric flux Φ = ∮ E·dA = q_enclosed / ε₀.",
                "Inside a hollow conductor in electrostatic equilibrium, the net electric field is zero and potential stays constant everywhere inside.",
                "Electric dipole torque: τ = p × E, and potential energy U = -p · E.",
              ],
              dpp: [
                "1. Two point charges +4q and +q are placed at distance L. Find the position of equilibrium for a third charge and determine whether it is stable or unstable.",
                "2. Calculate the electric flux passing through one face of a cube when a point charge q is placed at its exact center.",
                "3. A thin spherical shell of radius R carries uniform surface charge Q. Sketch the variation of electric field E with distance r from the center.",
              ],
            },
            {
              id: "phy-current",
              name: "Current Electricity",
              notes: [
                "Drift velocity: v_d = (eEτ) / m, and current relation I = n·e·A·v_d.",
                "Kirchhoff's Junction Rule conserves charge (ΣI = 0); Loop Rule conserves energy (ΣΔV = 0).",
                "Balanced Wheatstone bridge condition: R1 / R2 = R3 / R4 (zero current through the central galvanometer).",
              ],
              dpp: [
                "1. A wire of resistance 10 Ω is stretched uniformly to double its original length. Find its new resistance.",
                "2. Find the equivalent resistance across the body diagonal of a cube formed by 12 identical resistors of resistance R.",
                "3. Two cells of EMF E1, E2 and internal resistances r1, r2 are connected in parallel. Derive the equivalent EMF.",
              ],
            },
          ],
        },
        {
          name: "Chemistry",
          chapters: [
            {
              id: "chem-solutions",
              name: "Solutions",
              notes: [
                "Raoult's Law for volatile liquids: P_total = P°_A·x_A + P°_B·x_B.",
                "Colligative properties depend only on the number of solute particles, not their chemical identity—always account for the van 't Hoff factor (i).",
                "Elevation in boiling point: ΔT_b = i · K_b · m. Depression in freezing point: ΔT_f = i · K_f · m.",
              ],
              dpp: [
                "1. Calculate the molality of a 20% (w/w) aqueous KI solution (molar mass of KI = 166 g/mol).",
                "2. Which aqueous solution has a higher boiling point: 0.1 M NaCl or 0.1 M BaCl2? Explain using the van 't Hoff factor.",
                "3. Why do non-ideal solutions showing positive deviation from Raoult's Law form minimum-boiling azeotropes?",
              ],
            },
          ],
        },
        {
          name: "Mathematics",
          chapters: [
            {
              id: "math-matrices",
              name: "Matrices & Determinants",
              notes: [
                "For any square matrix A of order n: |adj(A)| = |A|^(n-1) and A · adj(A) = |A| · I.",
                "A square matrix is invertible if and only if |A| ≠ 0 (non-singular).",
                "For scalar k and n×n matrix A: |kA| = k^n · |A|.",
              ],
              dpp: [
                "1. If A is a 3×3 matrix with |A| = 4, find the values of |2A| and |adj(A)|.",
                "2. Prove that every square matrix can be uniquely expressed as the sum of a symmetric matrix and a skew-symmetric matrix.",
                "3. Solve the system of linear equations using matrix inversion: 2x + 3y = 5 and x - 2y = -1.",
              ],
            },
          ],
        },
      ],
    },
    {
      id: "revision-sprint",
      title: "Formula & Test Sprint",
      tag: "Open",
      desc: "High-yield short notes, previous-year pattern DPPs, and full-syllabus mock tests.",
      subjects: [
        {
          name: "Physics",
          chapters: [
            {
              id: "phy-kinematics",
              name: "Kinematics Quick Sheet",
              notes: [
                "Projectile Range: R = (u² sin 2θ) / g. Maximum height: H = (u² sin²θ) / (2g).",
                "Shortcut identity linking range and height: R tan θ = 4H.",
                "Relative velocity of A with respect to B: v_AB = v_A - v_B.",
              ],
              dpp: [
                "1. At what angle of projection does the horizontal range of a projectile equal its maximum height?",
                "2. A particle drops from rest from height H. Find the ratio of distances covered in the 1st, 2nd, and 3rd seconds.",
              ],
            },
          ],
        },
      ],
    },
  ],
  tests: [
    {
      id: "mock-1",
      title: "Minor Test 01 — Physics & Maths",
      subjectTag: "Electrostatics • Current • Matrices",
      durationMinutes: 10,
      marking: "+4 / -1",
      questions: [
        {
          id: "q1",
          q: "A wire of resistance R is stretched uniformly until its length becomes 2L. What is its new resistance?",
          options: ["2R", "4R", "R / 2", "8R"],
          answer: 1,
          explanation:
            "Volume stays constant, so doubling length halves the cross-sectional area. Therefore R' = ρ(2L) / (A/2) = 4R.",
        },
        {
          id: "q2",
          q: "If A is a 3×3 matrix and |A| = 3, what is the value of |adj(A)|?",
          options: ["3", "6", "9", "27"],
          answer: 2,
          explanation:
            "Using the property |adj(A)| = |A|^(n-1) for order n = 3 gives 3^(3-1) = 3² = 9.",
        },
        {
          id: "q3",
          q: "A charge q is placed at the center of a cube. What is the electric flux passing through ONE face of the cube?",
          options: ["q / ε₀", "q / 2ε₀", "q / 6ε₀", "q / 8ε₀"],
          answer: 2,
          explanation:
            "By Gauss's Law, total flux through all 6 identical faces is q / ε₀, so flux through one face is q / (6ε₀).",
        },
        {
          id: "q4",
          q: "For a 3×3 matrix A with |A| = 2, what is the value of |3A|?",
          options: ["6", "18", "54", "27"],
          answer: 2,
          explanation:
            "For an n×n matrix, |kA| = k^n · |A|. Here k = 3 and n = 3, so |3A| = 3³ × 2 = 27 × 2 = 54.",
        },
      ],
    },
    {
      id: "mock-2",
      title: "Quick Drill 02 — Solutions & Kinematics",
      subjectTag: "Chemistry • Physics",
      durationMinutes: 5,
      marking: "+4 / -1",
      questions: [
        {
          id: "q5",
          q: "Assuming complete dissociation, what is the van 't Hoff factor (i) for BaCl2 in dilute aqueous solution?",
          options: ["1", "2", "3", "4"],
          answer: 2,
          explanation:
            "BaCl2 dissociates into one Ba²⁺ ion and two Cl⁻ ions (1 + 2 = 3 ions total), so i = 3.",
        },
        {
          id: "q6",
          q: "At what projection angle θ is the horizontal range R of a projectile equal to 4 times its maximum height H?",
          options: ["30°", "45°", "60°", "76°"],
          answer: 1,
          explanation:
            "From R tan θ = 4H, setting R = 4H gives tan θ = 1, which corresponds to θ = 45°.",
        },
      ],
    },
  ],
  notices: [
    {
      id: "n1",
      date: "Dec 12, 2026",
      title: "Minor Test 01 & Quick Drill 02 Live",
      body: "Attempt both objective tests under the Test Series tab. Detailed step-by-step solutions unlock immediately after submission.",
    },
    {
      id: "n2",
      date: "Dec 10, 2026",
      title: "Electrostatics & Matrices DPPs Updated",
      body: "Added fresh conceptual practice problems inside Target 12th + Entrance 2027.",
    },
    {
      id: "n3",
      date: "Dec 08, 2026",
      title: "V1 Web Launch — Mobile App Roadmap",
      body: "StudyPulse V1 focuses purely on structured notes, DPPs, and tests. Video lectures and live doubt classes will roll out alongside the mobile app.",
    },
  ],
};
