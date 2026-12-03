import { jsPDF } from "jspdf";

async function loadLogo() {
  const image = new Image();
  image.src = "/imgs/hbnets-logo.webp?v=20260928-15";
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return { data: canvas.toDataURL("image/png"), ratio: canvas.height / canvas.width };
}

export async function downloadReceipt(sections, dateTime) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title: "Comprovante da solicitação HBnets", author: "HBnets", subject: "Resumo dos dados da solicitação" });
  const margin = 18;
  const contentWidth = 174;
  const columnWidth = 82;
  const bottom = 272;
  let y = 0;
  let logo;
  try { logo = await loadLogo(); } catch { /* The receipt remains available without the logo. */ }
  const submittedAt = new Date(dateTime || Date.now());
  const date = submittedAt.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const time = submittedAt.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  function header(continued = false) {
    doc.setFillColor("#6A00B8");
    doc.rect(0, 0, 210, 3, "F");
    if (logo) doc.addImage(logo.data, "PNG", margin, 13, 40, 40 * logo.ratio);
    else {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor("#6A00B8");
      doc.text("HBnets", margin, 23);
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor("#64748B");
    doc.text(`${date} às ${time}`, 192, 21, { align: "right" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(21);
    doc.setTextColor("#17151D");
    doc.text(continued ? "Resumo da solicitação" : "Comprovante da solicitação", margin, 42);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor("#64748B");
    doc.text("Confira abaixo os dados informados à HBnets.", margin, 50);
    y = 63;
  }

  function newPage() {
    doc.addPage();
    header(true);
  }

  function sectionTitle(title) {
    if (y + 35 > bottom) newPage();
    doc.setFillColor("#F6F0FB");
    doc.roundedRect(margin, y, contentWidth, 11, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor("#6A00B8");
    doc.text(title, margin + 4, y + 7.4);
    y += 18;
  }

  function drawFields(fields) {
    const wide = fields.length === 1 && fields[0].wide;
    const width = wide ? contentWidth : columnWidth;
    const items = fields.map(field => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      const lines = doc.splitTextToSize(String(field.value || "Não informado"), width);
      doc.setFontSize(8.5);
      return { label: doc.splitTextToSize(field.label, width), lines };
    });
    let offset = 0;
    const total = Math.max(...items.map(item => item.lines.length));
    while (offset < total) {
      const labelHeight = Math.max(...items.map(item => item.label.length)) * 3.5;
      const idealHeight = labelHeight + (total - offset) * 4.6 + 6;
      if (y + idealHeight > bottom && y > 84) newPage();
      const count = Math.max(1, Math.min(total - offset, Math.floor((bottom - y - labelHeight - 6) / 4.6)));
      items.forEach((item, index) => {
        const x = margin + index * (columnWidth + 10);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor("#64748B");
        doc.text(item.label, x, y);
        doc.setFontSize(10.5);
        doc.setTextColor("#17151D");
        const chunk = item.lines.slice(offset, offset + count);
        if (chunk.length) doc.text(chunk, x, y + labelHeight + 2, { lineHeightFactor: 1.24 });
      });
      y += labelHeight + count * 4.6 + 6;
      offset += count;
      if (offset < total) newPage();
    }
  }

  header();
  sections.forEach(section => {
    sectionTitle(section.title);
    let pending = [];
    section.fields.forEach(field => {
      if (field.wide) {
        if (pending.length) { drawFields(pending); pending = []; }
        drawFields([field]);
      } else {
        pending.push(field);
        if (pending.length === 2) { drawFields(pending); pending = []; }
      }
    });
    if (pending.length) drawFields(pending);
    y += 3;
  });

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor("#E2E8F0");
    doc.line(margin, 280, 192, 280);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor("#64748B");
    doc.text("HBnets · Guarde este resumo para consultar seus dados.", margin, 286);
    doc.text(`${page} / ${pages}`, 192, 286, { align: "right" });
  }
  doc.save("comprovante-hbnets.pdf");
}
