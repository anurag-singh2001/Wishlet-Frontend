export interface Demo {
  id: string;
  label: string;
  recipientName: string;
  senderName: string;
  message: string;
  occasion: string;
}

export const DEMOS: Demo[] = [
  {
    id: "diwali-diyas",
    label: "Diwali · Festival of Lights",
    occasion: "diwali",
    recipientName: "Meera",
    senderName: "Arjun",
    message: "May every diya you light bring joy, health and a year full of sweet surprises.",
  },
  {
    id: "christmas-snowglobe",
    label: "Christmas · Snow Globe",
    occasion: "christmas",
    recipientName: "Sara",
    senderName: "Kabir",
    message:
      "Wishing you cosy nights, twinkling lights and a Christmas full of the people you love.",
  },
  {
    id: "newyear-midnight",
    label: "New Year · Midnight Sparkle",
    occasion: "newyear",
    recipientName: "Aisha",
    senderName: "Rohan",
    message: "Here's to new adventures, big laughs and everything you're hoping for this year.",
  },
  {
    id: "birthday-minimal",
    label: "Birthday · Minimal",
    occasion: "birthday",
    recipientName: "Priya",
    senderName: "Rahul",
    message: "Happy birthday! You make every day brighter. Can't wait to celebrate with you.",
  },
  {
    id: "anniversary-cinematic",
    label: "Anniversary · Cinematic",
    occasion: "anniversary",
    recipientName: "Meera",
    senderName: "Arjun",
    message: "Five years of us, and I'd choose you every single time.",
  },
  {
    id: "congratulations-gold",
    label: "Congratulations · Black & Gold",
    occasion: "congratulations",
    recipientName: "Kabir",
    senderName: "Team",
    message: "You did it! So proud of you, the new job is lucky to have you.",
  },
  {
    id: "thank-you-botanical",
    label: "Thank you · Botanical",
    occasion: "thank-you",
    recipientName: "Mom",
    senderName: "Ananya",
    message: "Thank you for every packed lunch and every late-night talk.",
  },
];
