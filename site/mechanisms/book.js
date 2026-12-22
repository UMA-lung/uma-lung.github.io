window.clinicalRoutes = {
  "read-90-1": [
    "../nsclc-overview.html#read-90-1",
    "NSCLC総論"
  ],
  "read-90-2": [
    "../driver-negative.html#read-90-2",
    "ICI単剤"
  ],
  "read-90-3": [
    "../driver-negative.html#read-90-3",
    "ICI 2剤併用"
  ],
  "read-90-4": [
    "../driver-positive.html#read-90-4",
    "変異陽性NSCLC"
  ],
  "read-90-5": [
    "../driver-positive.html#read-90-5",
    "変異陽性NSCLC"
  ],
  "read-90-6": [
    "../driver-positive.html#read-90-6",
    "変異陽性NSCLC"
  ],
  "read-90-7": [
    "../driver-positive.html#read-90-7",
    "変異陽性NSCLC"
  ],
  "read-90-8": [
    "../driver-positive.html#read-90-8",
    "変異陽性NSCLC"
  ],
  "read-90-9": [
    "../driver-positive.html#read-90-9",
    "変異陽性NSCLC"
  ],
  "read-90-10": [
    "../driver-positive.html#read-90-10",
    "変異陽性NSCLC"
  ],
  "read-90-11": [
    "../egfr-firstline.html#read-90-11",
    "EGFR 1次治療選択ガイド"
  ],
  "read-90-12": [
    "../perioperative.html#read-90-12",
    "周術期薬物療法"
  ],
  "read-90-13": [
    "../adjuvant.html#read-90-13",
    "術後補助療法"
  ],
  "read-90-14": [
    "../irae.html#read-90-14",
    "irAE"
  ]
};
document.addEventListener('DOMContentLoaded', async () => {
  const slot = document.getElementById('nav-placeholder');
  try {
    const res = await fetch(slot.dataset.nav);
    if (!res.ok) throw Error(res.status);
    slot.innerHTML = await res.text();
    const footer = slot.querySelector('.disclaimer-footer');
    if (footer) document.body.append(footer);
    slot.querySelector('#nav-chemo')?.classList.add('active');
    const mobile = document.createElement('script');
    mobile.src = '../mobile.js';
    document.body.append(mobile);
  } catch {
    slot.innerHTML = '<a href="../index.html#chemo">LungAtlas ｜ 薬物療法</a>';
  }
});
