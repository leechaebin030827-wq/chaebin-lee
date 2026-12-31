// Loaded only on direct entry. No group means no Works listing.
PORTFOLIO.projects["scarcity-scanner"] = {
  "title": "Scarcity Scanner",
  "relatedHeading": "Related Projects",
  "discipline": "Speculative Design & Physical Computing",
  "template": "reading",
  "custom": true,
  "summary": "Scarcity Scanner generates three possible futures in which an everyday object becomes hard to find. A handheld scanner displays the scenarios and a wearable printer prints them on a receipt.",
  "related": [
    [
      "embodied-echo",
      "Kinetic Design & Fabrication"
    ],
    [
      "savy",
      "HRI & UX Design"
    ]
  ],
  "details": [
    [
      "Designer",
      "Chaebin Lee"
    ],
    [
      "Year",
      "2026"
    ],
    [
      "Role",
      "Research, Interaction Design, Hardware Prototyping, Software Development"
    ],
    [
      "Hardware",
      "Raspberry Pi 4B, Camera, LCD, Trigger Button, Receipt Printer"
    ],
    [
      "Tools",
      "ChatGPT, Codex, Claude 3D Builds, OpenCV YuNet"
    ],
    [
      "Film",
      "Watch the scanner in use",
      "https://youtu.be/awBKDyFqvas?si=p6hO4pcrFwQwb0lB"
    ],
    [
      "Spin-off",
      "Gwansang Scanner on GitHub",
      "https://github.com/leechaebin030827-wq/gwansang"
    ]
  ]
};
ARCHIVE.galleries.scanner = {
  "label": "Scarcity Scanner",
  "path": "assets/scarcity-scanner/",
  "cropRatios": {
    "printing.webp": "736 / 1308"
  },
  "items": [
    [
      "mockup.webp",
      1920,
      1440
    ],
    [
      "electronics.webp",
      1920,
      1440
    ],
    [
      "exploded.webp",
      1920,
      1247
    ],
    [
      "plate.webp",
      1920,
      1247
    ],
    [
      "printing.webp",
      736,
      1600
    ],
    [
      "wiring.jpg",
      2048,
      1536
    ],
    [
      "scanner.webp",
      1200,
      1600
    ],
    [
      "snacks.jpg",
      1152,
      2048
    ],
    [
      "results.webp",
      868,
      650
    ]
  ]
};
document.currentScript.insertAdjacentHTML('beforebegin', `<section data-view="scarcity-scanner" hidden>
        <div class="echo-media project-case-media panel-player" data-inline-panels data-current-panel="opening">
          <figure class="echo-media__rectangle project-case-media__rectangle">
            <div class="media-panel is-active" data-media-panel="opening"><img src="assets/scarcity-scanner/cover.jpg" width="2048" height="1152" alt="A glowing handheld scanner beside a trail of printed scenarios" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="bag"><img src="assets/scarcity-scanner/bag-timeline.png" width="3840" height="1672" alt="Timeline showing how shipping disruptions and uncertainty over naphtha supplies made Seoul waste bags scarce between February and March 2026" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="model"><img src="assets/scarcity-scanner/model-development.png" width="3840" height="3784" alt="Six Korean shortage cases and a flowchart showing how fifteen variables inform a twelve-week supply and demand simulation" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="banana"><img src="assets/scarcity-scanner/banana-scenario.png" width="1984" height="1790" alt="Diagram tracing a banana through the prediction model to a scenario where shipments overwhelm Korean ripening facilities" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="sketch"><img src="assets/scarcity-scanner/concept-sketch.png" width="1868" height="1162" alt="Handwritten UX flow notes and a concept sketch of a person holding the scanner and wearing the receipt printer" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="interface"><div class="photo-pair photo-pair--interface"><img src="assets/scarcity-scanner/interface.webp" width="1920" height="477" alt="Workbench, interface sketches and the sequence of orange-on-black screens" loading="lazy" decoding="async" /><img src="assets/scarcity-scanner/interface.webp" width="1920" height="477" alt="" loading="lazy" decoding="async" /></div></div>
            <div class="media-panel" data-media-panel="guide"><video src="assets/scarcity-scanner/guide.mp4" poster="assets/scarcity-scanner/guide.jpg" width="1620" height="1002" controls muted playsinline loop preload="none" aria-label="Claude 3D Builds walkthrough from print layout to final assembly"></video></div>
            <div class="media-panel" data-media-panel="assembly"><div class="photo-pair photo-pair--assembly"><img src="assets/scarcity-scanner/assembly.webp" width="1920" height="477" alt="CAD model, print bed, wiring inside the shell and a test receipt" loading="lazy" decoding="async" /><img src="assets/scarcity-scanner/assembly.webp" width="1920" height="477" alt="" loading="lazy" decoding="async" /></div></div>
            <div class="media-panel" data-media-panel="scan"><img src="assets/scarcity-scanner/scanner-in-use.png" width="1712" height="2230" alt="A person holding the scanner and printed scenarios beside the wearable printer" loading="lazy" decoding="async" /></div>
            <div class="media-panel" data-media-panel="walkthrough"></div>
            <div class="media-panel" data-media-panel="gwansang"><img src="assets/scarcity-scanner/gwansang.webp" width="1200" height="1600" alt="The same translucent scanner running a colourful Korean fortune-telling interface" loading="lazy" decoding="async" /></div>
            <figcaption class="echo-media__caption" data-panel-caption aria-live="polite">SCARCITY SCANNER / OBJECT FOUND</figcaption>
          </figure>
        </div>
        <section class="project-gallery" aria-label="Scarcity Scanner process gallery">
          <div class="project-photo-grid" role="group" aria-label="Prototyping and field tests" data-gallery="scanner"></div>
        </section>
        <div class="echo-content">
          <div class="echo-story l-stack">
            <section class="echo-story__section" data-chapter-media="bag" data-caption="FEBRUARY TO MARCH 2026 / SEOUL">
              <h2><span>What Changed in a Month?</span></h2>
              <p>In February 2026, a municipal trash bag in Seoul was an everyday consumable. By March, the same bag had become a scarce necessity. What made it so valuable in just one month?</p>
              <p>I traced the shift through disruptions to shipping in the Strait of Hormuz and uncertainty over the supply of naphtha, a raw material for plastics. I wanted to show how much of everyday life depends on conditions we rarely notice.</p>
            </section>
            <section class="echo-story__section" data-chapter-media="model" data-caption="SIX CASES / FIVE CATEGORIES / FIFTEEN VARIABLES">
              <h2><span>Developing the AI Model</span></h2>
              <p>I used ChatGPT to compare six shortages in Korea. For each one, I traced how an initial event affected supply and demand, drawing on news reports, industry data, policy changes and consumer responses.</p>
              <p>The comparison yielded fifteen variables in five groups. They describe how an object is made, how it reaches buyers, why people need it, what prompts them to buy it and how a shortage develops or eases.</p>
              <p>The model checks domestic production and import routes against events from the past 45 days. It considers how companies, governments and consumers might respond, then simulates supply and demand over twelve weeks.</p>
              <p data-chapter-media="banana" data-caption="MODEL TEST / BANANAS">With a banana as input, the model generated a scenario in which extreme weather reduces Philippine exports. Korean importers secure fruit from Ecuador and other suppliers. The new shipping schedules bring several shipments into port at once, exceeding the capacity of Korea’s ripening facilities.</p>
              <p>To evaluate a scenario, the model checks the evidence behind it and asks how plausible the outcome is. Could another supplier fill the gap? Would removing the bottleneck shorten the shortage? How far would the effects spread across Korea?</p>
            </section>
            <section class="echo-story__section" data-chapter-media="sketch" data-caption="CONCEPT SKETCH / SCAN AND PRINT">
              <h2><span>From a Price Check to a Future Scenario</span></h2>
              <p>I sketched tools for looking at an object, touching it and scanning it by hand. I chose the familiar gesture of a barcode scanner. Pulling the trigger would reveal how the object might become scarce in the future instead of displaying its current price.</p>
              <p>I used a paper mockup to check the grip, trigger and screen positions. I also tested the camera, LCD and button with a Raspberry Pi 4B.</p>
              <p data-chapter-media="interface" data-caption="INTERFACE / CAPTURE TO RESULTS">I designed the screens around the trigger press. The scanner shows the object it recognises, visualises the analysis and presents three scenarios ranging from plausible disruptions to unexpected ones.</p>
            </section>
            <section class="echo-story__section" data-chapter-media="guide" data-caption="CLAUDE 3D BUILDS / ASSEMBLY GUIDE">
              <h2><span>Building the Scanner with Claude 3D Builds</span></h2>
              <p>I brought sketches and STEP files for the electronic components into Claude 3D Builds. I used them to model the housing, position the parts and plan the screw mounts and cable routes.</p>
              <p>In the Build it tab, I checked the printer model and the layout of the parts on the print bed. I downloaded a 3MF file with settings for transparent PETG and printed the housing.</p>
              <p data-chapter-media="assembly" data-caption="FABRICATION / MODEL TO PRINTED RECEIPT">I followed the 3D assembly guide to secure the electronics inside the printed shell and wire the camera, display and trigger to the Raspberry Pi.</p>
            </section>
            <section class="echo-story__section" data-chapter-media="scan" data-caption="SCANNER AND PRINTED SCENARIOS">
              <h2><span>Scanning a Smartphone</span></h2>
              <p>With the printer worn across the body, the user points the scanner at a smartphone and presses the trigger. The screen shows the phone, then three possible futures in which it becomes scarce.</p>
              <div class="story-film" data-chapter-media="walkthrough" data-caption="SCARCITY SCANNER / VIDEO WALKTHROUGH">
                <p>The printer produces a receipt with the scenarios. The phone is still there in front of you. I wanted people to ask whether the things we take for granted today will still be there tomorrow.</p>
                <div class="video-embed"><iframe class="video-link" src="https://www.youtube.com/embed/awBKDyFqvas?playsinline=1&amp;rel=0" title="Scarcity Scanner walkthrough on YouTube" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
                <p class="story-action"><a href="https://youtu.be/awBKDyFqvas?si=p6hO4pcrFwQwb0lB" target="_blank" rel="noopener noreferrer">Watch the scanner in use on YouTube ↗</a></p>
              </div>
            </section>
            <section class="echo-story__section" data-chapter-media="gwansang" data-caption="SPIN-OFF / GWANSANG SCANNER">
              <h2><span>Bonus — The Gwansang Scanner</span></h2>
              <p>I kept the hardware and rewrote the software for a playful take on gwansang (관상), the Korean practice of face reading. The user chooses a topic, faces the camera and receives a printed fortune.</p>
              <p>OpenCV YuNet detects five points on the face. The software uses the spacing of the eyes, the position of the nose and the width of the mouth to select one of 36 fictional fortunes for the chosen topic. It runs offline on the Raspberry Pi and displays the result on the LCD before printing it.</p>
              <p>The Instagram Reel showing the Gwansang Scanner reached 570,000 views in one day.</p>
            </section>
          </div>
          <section class="echo-project-details">
            <div class="project-gallery-host"></div>
          </section>
        </div>
      </section>`);
