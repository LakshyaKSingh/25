export const STORY_CONFIG = {
  recipient: {
    name: "Kashish",
    futureTitle: "CA Kashish",
  },
  assets: {
    table: "/Table.png",
    blankLetter: "/blank letter.png",
    envelope: "/ENVELOPE.png",
    postbox: "/postoffice.png",
    writtenLetter: "/written letter.png",
  },
  /**
   * Pixel-measured visual anchor percentages inside the original PNGs.
   * Adjust these only if you swap an illustration for a different crop.
   */
  anchors: {
    tableLampBulb: { x: "43%", y: "28.3%" },
    tableMugSteam: { x: "71.5%", y: "34%" },
    envelopeWaxSeal: { x: "51.6%", y: "53.1%" },
    postboxSlot: { x: "49.3%", y: "33%" },
  },
  copy: {
    scene1: {
      eyebrow: "Christmas Eve · Midnight",
      headline:
        "Everyone else is celebrating tonight. You’re buried in books, far from home.",
      accent: "I know it’s tough, Kashish.",
      scrollCue: "Scroll gently",
    },
    scene2: {
      line1:
        "Distance and exams have a way of making the holidays feel quieter than they should.",
      line2:
        "So I figured—if you can’t go to Christmas this year, I’ll bring a little bit of it to you.",
    },
    scene3: {
      eyebrow: "A quiet moment for yourself",
      promptLabel: "Dear Santa, this year I really want...",
      placeholder:
        "to clear my next attempt, a warm meal from home, or just a good night's sleep...",
      defaultWish:
        "to clear my CA exams with flying colours, share a warm meal at home, and finally get a peaceful night's sleep.",
      sealButton: "Fold & Seal Wish",
      sealingHint: "Press to fold & stamp the wax seal",
      sealedMessage: "Your wish is sealed. Scroll down to drop it off →",
      editButton: "Unseal & rewrite",
    },
    scene4: {
      eyebrow: "Midnight Express · North Pole",
      title: "Send it to the North Pole",
      subtitle: "Keep scrolling gently as your letter slips into the postbox.",
      toastText: "Dispatched to the North Pole",
      receiptLabels: {
        header: "Post Office Receipt",
        wish: "Wish Received",
        status: "Status",
        statusValue: "Priority Dispatched",
        delivery: "Estimated Delivery",
        deliveryValue: "Right after you become CA Kashish.",
      },
    },
    scene5: {
      eyebrow: "A reply just arrived",
      closing:
        "Merry Christmas, future CA. Keep going—home and the celebrations will wait for you.",
      signature: "Always cheering for you",
      replayButton: "Replay Story",
      downloadButton: "Download Keepsake",
    },
  },
} as const;
