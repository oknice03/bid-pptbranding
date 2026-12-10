import assert from 'node:assert/strict';
import {readableHtml,sentenceBreak as br,withoutSentenceBreaks} from './readability.mjs';
const examples=[
 ['<p>안내하고 있습니다. 현재 자료를 보내주세요.</p>',1],
 ['<p>준비됐나요? 확인했습니다! 다음 단계입니다.</p>',2],
 ['<p>비율은 1.5입니다. 주소는 pptbranding.com입니다. 2026.12.10 기준입니다.</p>',2],
 ['<p><strong>확인했습니다.</strong> 다음 문장입니다.</p>',1],
 ['<p>확인했습니다.<br> 다음 문장입니다.</p>',0],
 ['<p>확인했습니다.<br class="pb-sentence-break"> 다음 문장입니다.</p>',1],
 ['<script type="application/ld+json">{"text":"문장입니다. 그대로 둡니다."}</script><p title="문장입니다. 속성입니다.">문장입니다. 본문입니다.</p>',1],
 ['<li><p>첫 문장입니다. 둘째 문장입니다.</p></li>',1],
 ['<p><a href="https://pptbranding.com/">홈페이지</a>입니다. 상담해 주세요.</p>',1]
];
for(const [source,count] of examples) {
 const result=readableHtml(source);
 assert.equal(result.split(br).length-1,count,source);
 assert.equal(withoutSentenceBreaks(result),withoutSentenceBreaks(source),'텍스트·속성 보존');
 assert.equal(readableHtml(result),result,'중복 줄바꿈 방지');
}
console.log('PASS: 문장 줄바꿈·숫자·링크·강조·기존 줄바꿈·JSON-LD 보존');
