// The permanent teeth BodyParts3D has: all 28 except the third molars, which
// it does not model. Side is the patient's. Each id's side and jaw were checked
// against where its mesh sits in the body (right = the right kidney's side,
// upper = above the occlusal plane), so the names below are the true ones.

const TYPES = [
  { key: 'central incisor', fdi: 1, aliases: ['central incisor', 'medial incisor', 'first incisor'] },
  { key: 'lateral incisor', fdi: 2, aliases: ['lateral incisor', 'second incisor'] },
  { key: 'canine', fdi: 3, aliases: ['canine', 'cuspid', 'eye tooth', 'eyetooth'] },
  { key: 'first premolar', fdi: 4, aliases: ['first premolar', 'first bicuspid'] },
  { key: 'second premolar', fdi: 5, aliases: ['second premolar', 'second bicuspid'] },
  { key: 'first molar', fdi: 6, aliases: ['first molar'] },
  { key: 'second molar', fdi: 7, aliases: ['second molar'] },
]

// FMA ids by [side][jaw], in TYPES order.
const IDS = {
  right: {
    upper: ['FMA55681', 'FMA55680', 'FMA55798', 'FMA55689', 'FMA55688', 'FMA55698', 'FMA55697'],
    lower: ['FMA57142', 'FMA57140', 'FMA55686', 'FMA55694', 'FMA55695', 'FMA55705', 'FMA55706'],
  },
  left: {
    upper: ['FMA55682', 'FMA55683', 'FMA55799', 'FMA55690', 'FMA55691', 'FMA55699', 'FMA55700'],
    lower: ['FMA57143', 'FMA57141', 'FMA55687', 'FMA55693', 'FMA55692', 'FMA55704', 'FMA55703'],
  },
}

// FDI quadrants: 1 upper right, 2 upper left, 3 lower left, 4 lower right.
const QUADRANT = { right: { upper: 1, lower: 4 }, left: { upper: 2, lower: 3 } }

export const ALL_TEETH = Object.values(IDS).flatMap((jaws) => Object.values(jaws).flat())

const cap = (s) => s[0].toUpperCase() + s.slice(1)

export const TEETH = []
for (const side of ['right', 'left'])
  for (const jaw of ['upper', 'lower'])
    TYPES.forEach((type, i) => {
      const fdi = `${QUADRANT[side][jaw]}${type.fdi}`
      TEETH.push({
        id: `tooth-${fdi}`,
        name: cap(`${side} ${jaw} ${type.key}`),
        aliases: [],
        kind: 'tooth',
        isolated: true,
        sway: true,
        backdrop: ALL_TEETH,
        fma: [IDS[side][jaw][i]],
        topics: ['1.6'],
        tooth: { side, jaw, type: type.key, fdi },
      })
    })

// An answer names the side, the jaw and the tooth in any order
// ("upper right first molar", "maxillary R 1st molar"), or gives the FDI number.
const SIDE = { right: 'right', r: 'right', dexter: 'right', left: 'left', l: 'left', sinister: 'left' }
const JAW = { upper: 'upper', maxillary: 'upper', maxilla: 'upper', superior: 'upper', lower: 'lower', mandibular: 'lower', mandible: 'lower', inferior: 'lower' }
const WORD = { '1st': 'first', '2nd': 'second', i: 'first', ii: 'second', tooth: '', teeth: '', the: '' }

export function readTooth(text) {
  const raw = text.toLowerCase().trim()
  if (/^\d\d$/.test(raw)) return { fdi: raw }
  let side
  let jaw
  const rest = []
  for (let w of raw.split(/[^a-z0-9]+/).filter(Boolean)) {
    w = WORD[w] ?? w
    if (!w) continue
    if (SIDE[w] && !side) side = SIDE[w]
    else if (JAW[w] && !jaw) jaw = JAW[w]
    else rest.push(w)
  }
  const phrase = rest.join(' ')
  const type = TYPES.find((t) => t.aliases.includes(phrase))?.key
  return { side, jaw, type }
}

export function isTooth(card, text) {
  const got = readTooth(text)
  if (got.fdi) return got.fdi === card.tooth.fdi
  return got.side === card.tooth.side && got.jaw === card.tooth.jaw && got.type === card.tooth.type
}
