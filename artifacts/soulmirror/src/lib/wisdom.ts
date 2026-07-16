export interface WisdomEntry {
  id: number;
  quote: string;
  author: string;
  tradition: string;
  theme: string;
  guideAffinity?: string;
}

export const WISDOM_LIBRARY: WisdomEntry[] = [
  { id: 1, quote: "You have power over your mind — not outside events. Realize this, and you will find strength.", author: "Marcus Aurelius", tradition: "Stoic", theme: "inner power", guideAffinity: "stoic" },
  { id: 2, quote: "The impediment to action advances action. What stands in the way becomes the way.", author: "Marcus Aurelius", tradition: "Stoic", theme: "obstacles", guideAffinity: "stoic" },
  { id: 3, quote: "Very little is needed to make a happy life; it is all within yourself, in your way of thinking.", author: "Marcus Aurelius", tradition: "Stoic", theme: "contentment", guideAffinity: "stoic" },
  { id: 4, quote: "We suffer more in imagination than in reality.", author: "Seneca", tradition: "Stoic", theme: "anxiety", guideAffinity: "stoic" },
  { id: 5, quote: "He who is brave is free.", author: "Seneca", tradition: "Stoic", theme: "courage", guideAffinity: "stoic" },
  { id: 6, quote: "Out beyond ideas of wrongdoing and rightdoing, there is a field. I'll meet you there.", author: "Rumi", tradition: "Sufi", theme: "transcendence", guideAffinity: "poet" },
  { id: 7, quote: "The wound is the place where the Light enters you.", author: "Rumi", tradition: "Sufi", theme: "healing", guideAffinity: "poet" },
  { id: 8, quote: "You were born with wings. Why prefer to crawl through life?", author: "Rumi", tradition: "Sufi", theme: "potential", guideAffinity: "poet" },
  { id: 9, quote: "What you seek is seeking you.", author: "Rumi", tradition: "Sufi", theme: "desire", guideAffinity: "poet" },
  { id: 10, quote: "Do not be satisfied with the stories that come before you. Unfold your own myth.", author: "Rumi", tradition: "Sufi", theme: "authenticity", guideAffinity: "poet" },
  { id: 11, quote: "I am not afraid. I was born to do this.", author: "Joan of Arc", tradition: "Western Mysticism", theme: "courage", guideAffinity: "coach" },
  { id: 12, quote: "Tell me, what is it you plan to do with your one wild and precious life?", author: "Mary Oliver", tradition: "Nature Mysticism", theme: "purpose", guideAffinity: "poet" },
  { id: 13, quote: "You do not have to be good. You do not have to walk on your knees for a hundred miles through the desert, repenting.", author: "Mary Oliver", tradition: "Nature Mysticism", theme: "self-compassion", guideAffinity: "nurturing" },
  { id: 14, quote: "Until you make the unconscious conscious, it will direct your life and you will call it fate.", author: "Carl Jung", tradition: "Jungian", theme: "shadow work", guideAffinity: "alchemist" },
  { id: 15, quote: "The privilege of a lifetime is to become who you truly are.", author: "Carl Jung", tradition: "Jungian", theme: "individuation", guideAffinity: "alchemist" },
  { id: 16, quote: "One does not become enlightened by imagining figures of light, but by making the darkness conscious.", author: "Carl Jung", tradition: "Jungian", theme: "shadow", guideAffinity: "alchemist" },
  { id: 17, quote: "Your vision will become clear only when you can look into your own heart. Who looks outside, dreams; who looks inside, awakes.", author: "Carl Jung", tradition: "Jungian", theme: "inner work", guideAffinity: "alchemist" },
  { id: 18, quote: "The most terrifying thing is to accept oneself completely.", author: "Carl Jung", tradition: "Jungian", theme: "self-acceptance", guideAffinity: "alchemist" },
  { id: 19, quote: "As above, so below, as within, so without.", author: "Hermes Trismegistus", tradition: "Hermetic", theme: "correspondence", guideAffinity: "astrologer" },
  { id: 20, quote: "The cosmos is within us. We are made of star-stuff.", author: "Carl Sagan", tradition: "Cosmic", theme: "connection", guideAffinity: "astrologer" },
  { id: 21, quote: "We are not human beings having a spiritual experience. We are spiritual beings having a human experience.", author: "Teilhard de Chardin", tradition: "Mystical Christianity", theme: "nature of self", guideAffinity: "astrologer" },
  { id: 22, quote: "The present moment always will have been.", author: "Eckhart Tolle", tradition: "Mindfulness", theme: "presence" },
  { id: 23, quote: "Surrender to what is. Let go of what was. Have faith in what will be.", author: "Sonia Ricotti", tradition: "Modern Spiritual", theme: "surrender" },
  { id: 24, quote: "The curious paradox is that when I accept myself just as I am, then I can change.", author: "Carl Rogers", tradition: "Humanistic Psychology", theme: "acceptance", guideAffinity: "nurturing" },
  { id: 25, quote: "Everything can be taken from a man but one thing: to choose one's attitude in any given set of circumstances.", author: "Viktor Frankl", tradition: "Existential", theme: "meaning", guideAffinity: "stoic" },
  { id: 26, quote: "Between stimulus and response there is a space. In that space is our power to choose our response.", author: "Viktor Frankl", tradition: "Existential", theme: "freedom", guideAffinity: "stoic" },
  { id: 27, quote: "The quieter you become, the more you are able to hear.", author: "Rumi", tradition: "Sufi", theme: "stillness", guideAffinity: "poet" },
  { id: 28, quote: "To love oneself is the beginning of a lifelong romance.", author: "Oscar Wilde", tradition: "Western", theme: "self-love" },
  { id: 29, quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein", tradition: "Scientific", theme: "challenge", guideAffinity: "coach" },
  { id: 30, quote: "Not all those who wander are lost.", author: "J.R.R. Tolkien", tradition: "Literary", theme: "journey" },
  { id: 31, quote: "She is too fond of books, and it has turned her brain.", author: "Louisa May Alcott", tradition: "Literary", theme: "passion" },
  { id: 32, quote: "The cave you fear to enter holds the treasure you seek.", author: "Joseph Campbell", tradition: "Mythological", theme: "shadow", guideAffinity: "alchemist" },
  { id: 33, quote: "Follow your bliss and the universe will open doors where there were only walls.", author: "Joseph Campbell", tradition: "Mythological", theme: "purpose", guideAffinity: "coach" },
  { id: 34, quote: "The privilege of a lifetime is being who you are.", author: "Joseph Campbell", tradition: "Mythological", theme: "authenticity" },
  { id: 35, quote: "Within you there is a stillness and a sanctuary to which you can retreat at any time.", author: "Hermann Hesse", tradition: "Literary", theme: "inner peace", guideAffinity: "stoic" },
  { id: 36, quote: "I am not what happened to me, I am what I choose to become.", author: "Carl Jung", tradition: "Jungian", theme: "agency", guideAffinity: "alchemist" },
  { id: 37, quote: "The goal of life is to make your heartbeat match the beat of the universe.", author: "Joseph Campbell", tradition: "Mythological", theme: "alignment" },
  { id: 38, quote: "Grief is just love with nowhere to go.", author: "Jamie Anderson", tradition: "Modern", theme: "grief" },
  { id: 39, quote: "What we once enjoyed and deeply loved we can never lose, for all that we love deeply becomes part of us.", author: "Helen Keller", tradition: "Western", theme: "love and loss" },
  { id: 40, quote: "Every breath is a resurrection.", author: "Gregory Orr", tradition: "Literary", theme: "renewal" },
];

export const TRADITIONS = ["All", "Stoic", "Sufi", "Jungian", "Nature Mysticism", "Cosmic", "Hermetic", "Existential", "Mythological", "Modern Spiritual"];
export const THEMES = ["All", "inner power", "healing", "shadow work", "courage", "purpose", "authenticity", "grief", "presence", "love and loss", "surrender"];

export function getDailyWisdom(): WisdomEntry {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return WISDOM_LIBRARY[dayOfYear % WISDOM_LIBRARY.length]!;
}
