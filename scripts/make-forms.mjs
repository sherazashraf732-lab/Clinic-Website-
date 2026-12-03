/**
 * Generates placeholder clinic PDFs (one page each) with no dependencies.
 * Run: node scripts/make-forms.mjs
 * TODO(content): replace these with the practice's real, reviewed forms.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const esc = (value) =>
  value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

const text = (font, size, x, y, value) =>
  `BT /${font} ${size} Tf ${x} ${y} Td (${esc(value)}) Tj ET`;

const rule = (x1, y, x2) => `${x1} ${y} m ${x2} ${y} l S`;

function buildPdf({ title, subtitle, blocks }) {
  const content = [];
  content.push("0.06 0.1 0.09 rg");
  content.push(text("F2", 20, 56, 742, title));
  content.push("0.4 0.46 0.43 rg");
  content.push(text("F1", 9, 56, 726, subtitle));
  content.push("0.06 0.1 0.09 RG");
  content.push("0.75 w");
  content.push(rule(56, 714, 556));

  let y = 690;
  for (const block of blocks) {
    if (block.heading) {
      content.push("0.06 0.1 0.09 rg");
      content.push(text("F2", 11, 56, y, block.heading.toUpperCase()));
      y -= 6;
      content.push("0.85 0.86 0.82 RG");
      content.push(rule(56, y, 556));
      y -= 20;
    }
    if (block.lines) {
      content.push("0.23 0.29 0.27 rg");
      for (const line of block.lines) {
        content.push(text("F1", 10, 56, y, line));
        y -= 18;
        content.push("0.8 0.81 0.77 RG");
        content.push(rule(56, y + 5, 556));
        y -= 6;
      }
    }
    if (block.fields) {
      content.push("0.23 0.29 0.27 rg");
      for (const field of block.fields) {
        content.push(text("F1", 10, 56, y, `${field}  ______________________________`));
        y -= 24;
      }
    }
    if (block.checkboxes) {
      content.push("0.23 0.29 0.27 rg");
      for (const label of block.checkboxes) {
        content.push("0.06 0.1 0.09 RG");
        content.push(`56 ${y - 2} 8 8 re S`);
        content.push("0.23 0.29 0.27 rg");
        content.push(text("F1", 10, 70, y, label));
        y -= 18;
      }
      y -= 6;
    }
    if (block.paragraph) {
      content.push("0.23 0.29 0.27 rg");
      const words = block.paragraph.split(" ");
      let line = "";
      const maxChars = 104;
      for (const word of words) {
        if ((line + word).length > maxChars) {
          content.push(text("F1", 9, 56, y, line.trim()));
          y -= 13;
          line = "";
        }
        line += `${word} `;
      }
      if (line.trim()) {
        content.push(text("F1", 9, 56, y, line.trim()));
        y -= 13;
      }
      y -= 8;
    }
    y -= 4;
  }

  content.push("0.5 0.55 0.52 rg");
  content.push(
    text(
      "F1",
      7.5,
      56,
      48,
      "Demo form. Not a real medical practice. TODO(content): replace with reviewed clinic forms.",
    ),
  );

  const stream = content.join("\n");
  const objects = [
    ["1", "<< /Type /Catalog /Pages 2 0 R >>"],
    ["2", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
    [
      "3",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    ],
    [
      "4",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ],
    [
      "5",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ],
    [
      "6",
      `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
    ],
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (const [id, body] of objects) {
    offsets[id] = Buffer.byteLength(pdf, "latin1");
    pdf += `${id} 0 obj\n${body}\nendobj\n`;
  }
  const xrefStart = Buffer.byteLength(pdf, "latin1");
  pdf += "xref\n0 7\n0000000000 65535 f \n";
  for (let id = 1; id <= 6; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

const outDir = join(process.cwd(), "public", "forms");
mkdirSync(outDir, { recursive: true });

const forms = [
  {
    file: "new-patient-intake.pdf",
    title: "New Patient Intake",
    subtitle:
      "Northfield Family Medicine · 4410 N Lamar Blvd, Suite 200, Austin, TX 78756",
    blocks: [
      {
        heading: "Patient information",
        fields: ["Full name", "Date of birth", "Address", "Phone", "Email"],
      },
      {
        heading: "Insurance",
        fields: ["Carrier", "Member ID", "Group number"],
      },
      {
        heading: "Current medications",
        lines: ["1.", "2.", "3.", "4."],
      },
      {
        heading: "Allergies",
        lines: ["1.", "2."],
      },
      {
        heading: "Medical history (check all that apply)",
        checkboxes: [
          "Diabetes / prediabetes",
          "High blood pressure",
          "High cholesterol",
          "Asthma or COPD",
          "Thyroid condition",
          "Heart disease",
          "None of the above",
        ],
      },
      {
        heading: "Emergency contact",
        fields: ["Name and relationship", "Phone"],
      },
      {
        paragraph:
          "I confirm the information above is accurate to the best of my knowledge and authorize Northfield Family Medicine to contact me about appointments and results.",
      },
      { fields: ["Signature", "Date"] },
    ],
  },
  {
    file: "records-release.pdf",
    title: "Authorization to Release Records",
    subtitle: "Northfield Family Medicine · Phone (512) 555-0142 · Fax (512) 555-0143",
    blocks: [
      {
        heading: "Patient",
        fields: ["Full name", "Date of birth", "Phone", "Email"],
      },
      {
        heading: "Records requested",
        fields: ["Description of records", "Date range"],
      },
      {
        heading: "Release to",
        fields: ["Recipient name", "Organization", "Address or fax"],
      },
      {
        heading: "Delivery method",
        checkboxes: [
          "Patient portal",
          "Encrypted email",
          "Postal mail",
          "Pick up in person",
        ],
      },
      {
        paragraph:
          "I authorize Northfield Family Medicine to use and disclose the protected health information described above for the purpose of continuity of care. I understand this authorization is voluntary, that treatment is not conditioned on signing it, and that I may revoke it in writing at any time except where action has already been taken. Records will be released after identity verification.",
      },
      { fields: ["Signature", "Date", "Witness (if collected in person)"] },
    ],
  },
  {
    file: "insurance-update.pdf",
    title: "Insurance Update",
    subtitle: "Northfield Family Medicine · Please bring your card to your next visit",
    blocks: [
      {
        heading: "Patient",
        fields: ["Full name", "Date of birth", "Phone"],
      },
      {
        heading: "Primary insurance",
        fields: ["Carrier", "Plan name", "Member ID", "Group number", "Effective date"],
      },
      {
        heading: "Secondary insurance (if any)",
        fields: ["Carrier", "Member ID", "Relationship to subscriber"],
      },
      {
        heading: "Reason for update",
        checkboxes: ["New plan", "Plan changed", "Card reissued", "Coverage ended"],
      },
      {
        paragraph:
          "I confirm the insurance information above is current and authorize Northfield Family Medicine to verify eligibility and submit claims to this plan. I understand I am responsible for any amount not covered, and that the practice will provide a good-faith estimate on request.",
      },
      { fields: ["Signature", "Date"] },
    ],
  },
];

for (const form of forms) {
  const buffer = buildPdf(form);
  writeFileSync(join(outDir, form.file), buffer);
  console.log(`wrote public/forms/${form.file} (${buffer.length} bytes)`);
}
