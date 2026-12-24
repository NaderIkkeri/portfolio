'use client';

import { useEffect, useRef } from 'react';

/* Drawn examples of two projects. Every name and number in the first one is made up. */

export function RfqExample() {
  const papers = useRef<HTMLDivElement>(null);

  // How far each row of the record is from its words in the letter. globals.css moves it as you scroll.
  useEffect(() => {
    const el = papers.current!;
    const resized = new ResizeObserver(() => {
      for (const row of el.querySelectorAll<HTMLElement>('.record [data-field]')) {
        const words = el.querySelector(`.letter [data-field='${row.dataset.field}']`)!.getClientRects()[0];
        const base = row.offsetParent!.getBoundingClientRect(); // the row itself may be on its way
        row.style.setProperty('--dx', `${words.left - base.left - row.offsetLeft}px`);
        row.style.setProperty('--dy', `${words.top - base.top - row.offsetTop}px`);
        row.style.setProperty('--size', `${words.height / row.offsetHeight}`);
      }
    });
    resized.observe(el);
    return () => resized.disconnect();
  }, []);

  return (
    <figure className="rfq">
      <div ref={papers} className="papers" aria-hidden="true">
        <div className="letter">
          <p className="letterhead">Example Refinery Co.</p>
          <p>Dear sir,</p>
          <p>
            Kindly send your best price for <mark data-field="1">12 nos gate valve 6&quot; class 150</mark> and
            also <mark data-field="2">500 mtrs XLPE cable 4C x 16 sqmm</mark>. We need{' '}
            <mark data-field="3">corrosion inhibitor in 25 kg drums, 8 drums</mark> with the same delivery.
          </p>
          <p>
            Material must reach site before <mark data-field="4">14th January</mark> positively.
          </p>
          <p>Thanks and regards</p>
        </div>
        <div className="record">
          <p className="record-title">Quotation request</p>
          <dl>
            <dt>Customer</dt>
            <dd>Example Refinery Co.</dd>
            <dt>Deliver by</dt>
            <dd>
              <mark data-field="4">14 Jan 2027</mark>
            </dd>
          </dl>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              <tr data-field="1">
                <td>Gate valve, 6 in, class 150</td>
                <td>12</td>
                <td>Piece</td>
              </tr>
              <tr data-field="2">
                <td>XLPE cable, 4 core, 16 mm²</td>
                <td>500</td>
                <td>Metre</td>
              </tr>
              <tr data-field="3">
                <td>Corrosion inhibitor, 25 kg</td>
                <td>8</td>
                <td>Drum</td>
              </tr>
            </tbody>
          </table>
          <div className="sign-off">
            <span>Saved in ERPNext, no human in the loop</span>
            <svg viewBox="0 0 24 24">
              <path pathLength="1" d="M4 13l5 6L20 5" />
            </svg>
          </div>
        </div>
      </div>
      <figcaption>
        Drawn example with made-up data. Each colour marks one detail in the letter and where it lands in the
        record.
      </figcaption>
    </figure>
  );
}

const stages = ['Pending', 'Sourcing', 'Quality check', 'Logistics', 'Delivered'];
const documents = ['Sales order', 'Purchase order', 'Purchase receipt', 'Delivery note'];

export function OrderFlow() {
  return (
    <figure className="orders">
      <ol>
        {documents.map((document, i) => (
          <li key={document}>
            <span>{document} submitted</span>
            <strong>{stages[i]}</strong>
            <span className="track" aria-hidden="true">
              {stages.map((stage, s) => (
                <i key={stage} data-done={s <= i} />
              ))}
            </span>
            {i === documents.length - 1 && (
              <span className="order" aria-hidden="true">
                <b>Order</b>
              </span>
            )}
          </li>
        ))}
      </ol>
      <figcaption>The document someone submits in ERPNext, and the stage the order then shows.</figcaption>
    </figure>
  );
}
