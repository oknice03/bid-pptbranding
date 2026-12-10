// The public HTML must remain readable without JavaScript.
// Add sentence breaks only to prose, never to attributes, metadata or scripts.
const segmenter = new Intl.Segmenter('ko', { granularity: 'sentence' });
export const sentenceBreak = '<br class="pb-sentence-break">';
function formatProse(inner) {
  if (/<(?:p|ul|ol|li|div|table)\b/i.test(inner)) return inner;
  const tokens = inner.split(/(<[^>]+>)/g);
  let plain = '';
  const ranges = [];
  for (let i=0;i<tokens.length;i++) {
    if (tokens[i].startsWith('<')) {
      if (/^<br\b/i.test(tokens[i]) || /^<span\b[^>]*class="[^"]*pilot-sentence/i.test(tokens[i])) plain += '\n';
    } else {
      ranges.push({i,start:plain.length,end:plain.length+tokens[i].length});
      plain += tokens[i];
    }
  }
  const segments = [...segmenter.segment(plain)];
  const cuts = [];
  for(let i=0;i<segments.length-1;i++) {
    const {segment,index} = segments[i];
    if (/\n\s*$/.test(segment) || !/[.!?。！？][”’"')\]」』]*\s*$/.test(segment)) continue;
    const cut=index+segment.trimEnd().length;
    if (!plain.slice(cut).trim()) continue;
    cuts.push(cut);
  }
  for(const range of ranges) {
    const offsets=cuts.filter(c=>c>range.start&&c<=range.end).map(c=>c-range.start).sort((a,b)=>b-a);
    for(const offset of offsets) tokens[range.i]=tokens[range.i].slice(0,offset)+sentenceBreak+tokens[range.i].slice(offset);
  }
  return tokens.join('');
}
export function readableHtml(html) {
  return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<!--[\s\S]*?-->)/gi).map((part,i)=>{
    if(i%2) return part;
    for(const tag of ['p','figcaption','dd','li']) part=part.replace(new RegExp('(<'+tag+'\\b[^>]*>)([\\s\\S]*?)(<\\/'+tag+'>)','gi'),(_,open,inner,close)=>open+formatProse(inner)+close);
    return part;
  }).join('');
}
export function withoutSentenceBreaks(html) { return html.replaceAll(sentenceBreak,''); }
