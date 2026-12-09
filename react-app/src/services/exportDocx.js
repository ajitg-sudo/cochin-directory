import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HorizontalPositionAlign,
  HorizontalPositionRelativeFrom,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  TextWrappingType,
  VerticalPositionAlign,
  VerticalPositionRelativeFrom,
  WidthType,
} from 'docx';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

const FONT_BODY = 'Arial';
const FONT_BAR = 'Arial Black';
const SIZE_11PT = 22; // half-points
const SIZE_13PT = 26;
const SIZE_BAR = 22;

async function fetchImageBuffer(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load asset: ${path}`);
  return res.arrayBuffer();
}

function createCyanBar(title, widthTwips) {
  return new Table({
    width: { size: widthTwips, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: widthTwips, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: 'auto',
              fill: '6DE4FA',
            },
            margins: { top: 60, bottom: 60, left: 160, right: 160 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: title,
                    font: FONT_BAR,
                    size: SIZE_BAR,
                    bold: true,
                    color: '000000',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createSocialParagraph(label, value) {
  const display = value || 'NA';
  return new Paragraph({
    spacing: { before: 0, after: 40, line: 276 },
    indent: { left: 120 },
    children: [
      new TextRun({
        text: `${label}: `,
        font: FONT_BODY,
        size: SIZE_11PT,
        bold: true,
        color: '0F172A',
      }),
      new TextRun({
        text: display,
        font: FONT_BODY,
        size: SIZE_11PT,
        bold: !value,
        color: '1E293B',
      }),
    ],
  });
}

function buildDelegateChildren(delegate, bannerBuf, isFirstPage) {
  const productsText =
    delegate.productGroups.length > 0
      ? delegate.productGroups.join(' | ')
      : 'NA';

  const identityHeaderTable = new Table({
    width: { size: 11057, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 11057, type: WidthType.DXA },
            shading: {
              type: ShadingType.CLEAR,
              color: 'auto',
              fill: '9B8EC4',
            },
            margins: { top: 100, bottom: 100, left: 200, right: 200 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 40 },
                children: [
                  new TextRun({
                    text: delegate.role,
                    font: FONT_BODY,
                    size: SIZE_13PT,
                    bold: true,
                    color: 'FFFFFF',
                  }),
                ],
              }),
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  new TextRun({
                    text: delegate.name.toUpperCase(),
                    font: FONT_BODY,
                    size: SIZE_13PT,
                    bold: true,
                    color: 'FFFFFF',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const twoColTable = new Table({
    width: { size: 11057, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 6900, type: WidthType.DXA },
            margins: { top: 0, bottom: 0, left: 0, right: 240 },
            children: [
              createCyanBar('Type of Projects', 6146),
              new Paragraph({
                spacing: { before: 120, after: 160, line: 276 },
                indent: { left: 140 },
                children: [
                  new TextRun({
                    text: delegate.typeOfProjects,
                    font: FONT_BODY,
                    size: SIZE_11PT,
                    color: '1E293B',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 4157, type: WidthType.DXA },
            margins: { top: 0, bottom: 0, left: 120, right: 0 },
            children: [
              createCyanBar('Procurement Period', 3716),
              new Paragraph({
                spacing: { before: 120, after: 160, line: 276 },
                indent: { left: 140 },
                children: [
                  new TextRun({
                    text: delegate.procurementPeriod,
                    font: FONT_BODY,
                    size: SIZE_11PT,
                    bold: true,
                    color: '0F172A',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return [
    new Paragraph({
      pageBreakBefore: !isFirstPage,
      spacing: { before: 0, after: 120 },
      children: [
        new ImageRun({
          data: bannerBuf,
          transformation: { width: 718, height: 189 },
          type: 'png',
        }),
      ],
    }),

    identityHeaderTable,

    new Paragraph({
      spacing: { before: 140, after: 40 },
      indent: { left: 120 },
      children: [
        new TextRun({
          text: delegate.company.toUpperCase(),
          font: FONT_BODY,
          size: SIZE_13PT,
          bold: true,
          color: '0F172A',
        }),
      ],
    }),

    new Paragraph({
      spacing: { before: 0, after: 180 },
      indent: { left: 120 },
      children: [
        new TextRun({
          text: `\u260E  ${delegate.phone}`,
          font: FONT_BODY,
          size: SIZE_13PT,
          bold: true,
          color: '0F172A',
        }),
      ],
    }),

    new Paragraph({
      spacing: { before: 0, after: 100, line: 276 },
      indent: { left: 120 },
      children: [
        new TextRun({
          text: delegate.email,
          font: FONT_BODY,
          size: SIZE_11PT,
          color: '1E293B',
        }),
      ],
    }),

    createSocialParagraph('Personal Instagram', delegate.socials.personalInstagram),
    createSocialParagraph('Company Instagram', delegate.socials.companyInstagram),
    createSocialParagraph('Personal LinkedIn', delegate.socials.personalLinkedIn),
    createSocialParagraph('Company LinkedIn', delegate.socials.companyLinkedIn),

    new Paragraph({ spacing: { before: 160, after: 0 } }),
    createCyanBar('2026 Projects', 6864),
    new Paragraph({
      spacing: { before: 120, after: 180, line: 276 },
      indent: { left: 140 },
      children: [
        new TextRun({
          text: delegate.projects2026,
          font: FONT_BODY,
          size: SIZE_11PT,
          color: '1E293B',
        }),
      ],
    }),

    twoColTable,

    new Paragraph({ spacing: { before: 60, after: 0 } }),
    createCyanBar('Product Requirements', 6146),
    new Paragraph({
      spacing: { before: 120, after: 0, line: 276 },
      indent: { left: 140 },
      children: [
        new TextRun({
          text: productsText,
          font: FONT_BODY,
          size: SIZE_11PT,
          color: '1E293B',
        }),
      ],
    }),
  ];
}

export async function exportDirectoryToDocx(delegates, filename = 'Navig8-Directory-Day2.docx') {
  const [bannerBuf, watermarkBuf, footerBuf] = await Promise.all([
    fetchImageBuffer('/assets/image4.png'),
    fetchImageBuffer('/assets/image7.png'),
    fetchImageBuffer('/assets/image8.png'),
  ]);

  const header = new Header({
    children: [
      new Paragraph({
        spacing: { before: 0, after: 0 },
        children: [
          new ImageRun({
            data: watermarkBuf,
            transformation: { width: 680, height: 961 },
            type: 'png',
            floating: {
              horizontalPosition: {
                relative: HorizontalPositionRelativeFrom.MARGIN,
                align: HorizontalPositionAlign.CENTER,
              },
              verticalPosition: {
                relative: VerticalPositionRelativeFrom.MARGIN,
                align: VerticalPositionAlign.CENTER,
              },
              behindDocument: true,
              wrap: { type: TextWrappingType.NONE },
            },
          }),
        ],
      }),
    ],
  });

  const footer = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new ImageRun({
            data: footerBuf,
            transformation: { width: 737, height: 67 },
            type: 'png',
          }),
        ],
      }),
    ],
  });

  const children = delegates.flatMap((delegate, idx) =>
    buildDelegateChildren(delegate, bannerBuf, idx === 0)
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: {
              top: 260,
              right: 616,
              bottom: 1418,
              left: 567,
              header: 11,
              footer: 218,
              gutter: 0,
            },
          },
        },
        headers: { default: header },
        footers: { default: footer },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
