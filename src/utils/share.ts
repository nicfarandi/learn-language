/** Plain-text summaries to send a friend through the phone's share sheet (no accounts, no server). */

/** A place's postcard: where, how many stamps, and the app. */
export function postcardMessage(place: { name: string; en: string }, stamps: number, total: number): string {
  const done = stamps >= total;
  return [
    `A postcard from ${place.name} (${place.en})!`,
    done ? `All ${total} stamps collected: I finished this place in my French course.` : `${stamps} of ${total} stamps so far in my French course.`,
    'Learning French with Minou · Learn Language',
  ].join('\n');
}

/** The week so far: days practised, minutes, words learnt and postcards collected. */
export function weekMessage(week: { days: number; minutes: number; words: number; streak: number; postcards: readonly string[] }): string {
  const lines = [
    'My French this week, with Minou:',
    `• ${week.days} ${week.days === 1 ? 'day' : 'days'} of practice${week.streak > 1 ? ` (${week.streak} days in a row)` : ''}`,
    `• ${week.minutes} ${week.minutes === 1 ? 'minute' : 'minutes'} in all`,
    `• ${week.words} ${week.words === 1 ? 'word' : 'words'} learnt`,
  ];
  if (week.postcards.length) {
    const shown = week.postcards.slice(-3).join(', ');
    lines.push(`• ${week.postcards.length} ${week.postcards.length === 1 ? 'postcard' : 'postcards'} collected, including ${shown}`);
  }
  lines.push('Learn Language · à bientôt !');
  return lines.join('\n');
}
