'use strict';
(() => {
  const notes = $('#notes'), resource = $('#resource'), lesson = $('#lesson'), test = $('#test');
  const status = $('#quiz-status'), generate = $('#generate');
  const limit = notes.maxLength;
  let ticket = 0, questions = [];
  const normal = value => value.normalize('NFC').trim().toLocaleLowerCase('vi').replace(/\s+/g,' ').replace(/[.!?;]+$/,'');
  const feedback = (message, error = false) => {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  };
  const shuffle = list => {
    const pool = list.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  };

  // Read only the text-bearing XML part of a Word document. Do not resolve external relationships.
  async function word(file) {
    const bytes = new Uint8Array(await file.arrayBuffer()), view = new DataView(bytes.buffer);
    const u16 = p => view.getUint16(p, true), u32 = p => view.getUint32(p, true);
    const decode = data => new TextDecoder().decode(data);
    let end = bytes.length - 22;
    while (end >= 0 && end > bytes.length - 65600 && u32(end) !== 0x06054b50) end--;
    if (end < 0 || u32(end) !== 0x06054b50) throw Error();
    let p = u32(end + 16);
    for (let i = 0; i < u16(end + 10); i++) {
      if (u32(p) !== 0x02014b50) throw Error();
      const name = decode(bytes.subarray(p + 46, p + 46 + u16(p + 28)));
      if (name === 'word/document.xml') {
        const offset = u32(p + 42), method = u16(p + 10);
        const start = offset + 30 + u16(offset + 26) + u16(offset + 28);
        if (u32(offset) !== 0x04034b50 || ![0,8].includes(method) || u32(p+24) > 8000000) throw Error();
        let stream = file.slice(start, start + u32(p + 20)).stream();
        if (method === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
        const reader = stream.getReader(), chunks = [];
        let total = 0;
        while (true) {
          const {value, done} = await reader.read();
          if (done) break;
          total += value.length;
          if (total > 8000000) { await reader.cancel(); throw Error(); }
          chunks.push(value);
        }
        const xml = await new Blob(chunks).text();
        if (/<!DOCTYPE/i.test(xml)) throw Error();
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const elements = (el, tag) => Array.from(el.getElementsByTagNameNS('*',tag));
        return elements(doc,'p').map(para => elements(para,'t').map(t => t.textContent).join('')).join('\n');
      }
      p += 46 + u16(p + 28) + u16(p + 30) + u16(p + 32);
    }
    throw Error();
  }

  async function pdf(file, current) {
    const lib = await import('./pdf.mjs');
    lib.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.mjs',location.href).href;
    const loading = lib.getDocument({data:await file.arrayBuffer(), isEvalSupported:false, useWorkerFetch:false, stopAtErrors:false});
    try {
      const doc = await loading.promise;
      let text = '';
      for (let i = 1; i <= doc.numPages && text.length <= limit && current === ticket; i++) {
        feedback('Đang đọc trang ' + i + '/' + doc.numPages + '…');
        const page = await doc.getPage(i);
        const {items} = await page.getTextContent();
        text += items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('') + '\n';
        page.cleanup();
      }
      return text.replace(/([^.!?:;\n])\n(?=\p{Ll})/gu,'$1 ');
    } finally { await loading.destroy(); }
  }

  function clearTest() {
    test.replaceChildren();
    test.hidden = true;
    lesson.hidden = false;
    questions = [];
    feedback('');
  }
  lesson.addEventListener('reset', () => {
    ticket++;
    notes.readOnly = generate.disabled = false;
    clearTest();
  });
  notes.addEventListener('input', () => feedback(''));
  resource.addEventListener('change', async () => {
    const file = resource.files[0];
    if (!file) return;
    const current = ++ticket;
    clearTest();
    notes.readOnly = generate.disabled = true;
    feedback('Đang đọc bài học…');
    try {
      if (!file.size || file.size > 15000000) return feedback('Chọn tệp có nội dung, tối đa 15 MB.',true);
      let text;
      if (/\.docx$/i.test(file.name)) text = await word(file);
      else if (/\.pdf$/i.test(file.name)) text = await pdf(file,current);
      else if (/\.(txt|md|srt|vtt)$/i.test(file.name)) {
        text = await file.text();
        if (/\.(srt|vtt)$/i.test(file.name)) text = text.split(/\r?\n/).filter(s => !/^\s*\d+\s*$|-->|^WEBVTT/.test(s)).join(' ').replace(/<[^>]+>/g,'');
      } else return feedback('Chọn PDF, DOCX, TXT, MD hoặc tệp phụ đề SRT/VTT.',true);
      if (ticket !== current) return;
      text = text.trim().normalize('NFC');
      if (!text || !/\p{L}/u.test(text)) return feedback('Không tìm thấy chữ. Với tài liệu scan, hãy dán nội dung vào ô bài học.',true);
      notes.value = text.slice(0,limit);
      feedback((text.length > limit ? 'Chỉ lấy 120.000 ký tự đầu. ' : 'Đã đọc tệp. ') + 'Bạn có thể sửa nội dung trước khi tạo quiz.');
    } catch {
      if (current === ticket) feedback('Không đọc được tệp. Hãy dùng tệp có chữ, không đặt mật khẩu, hoặc dán nội dung.',true);
    } finally {
      if (current === ticket) {
        notes.readOnly = generate.disabled = false;
        if (status.hasAttribute('data-error')) resource.value = '';
      }
    }
  });

  function candidates(text) {
    const bank = [], seen = new Set();
    const clean = text.normalize('NFC').replace(/[*#]+\s*/g,'').replace(/\r/g,'');
    const add = (prompt, answer, source, kind) => {
      const key = normal(prompt);
      if (!answer || !normal(answer) || answer.length > 85 || seen.has(key) ||
          !/[\p{L}\d]/u.test(answer) || !/[\p{L}\d]/u.test(prompt.replace('…',''))) return;
      seen.add(key);
      bank.push({prompt,answer,source,kind});
    };
    for (let line of clean.split(/\n+|(?<=[.!?;])\s+/u)) {
      line = line.trim().replace(/^([-•–]\s*|\d+[.)]\s+)/,'').replace(/\s+/g,' ').replace(/[.;]$/,'');
      if (line.length < 5 || line.length > 550 || /^https?:|^.{1,100}\?$/i.test(line)) continue;
      const relation = line.match(/^(.{1,80}?)(?:\s+(là|gọi là|bao gồm|gồm|có nghĩa là|được định nghĩa là|is|are|means)\s+|\s*[:=]\s*|\s+[–—-]\s+)(.{1,360})$/i);
      if (relation && !/^\d+$/.test(relation[1])) {
        const [,left,verb,right] = relation;
        if (line.includes('=') && !verb && right.length <= 65) {
          add('Hoàn thành công thức: ' + left + ' = …', right, line, 'formula');
        } else if (/^(đơn vị|thủ đô|kí hiệu|ký hiệu|tên |số |giá trị|người |năm |tác giả|công thức)/i.test(left) && right.length <= 75) {
          add(left + ' ' + (verb || 'là') + ' …',right,line,'fact');
        } else {
          add('… ' + (verb || 'là') + ' ' + right,left,line,'term');
        }
        continue;
      }
      const words = [...line.matchAll(/\d+(?:[.,]\d+)?%?|[\p{L}][\p{L}\p{M}-]*/gu)];
      if (words.length < 4) continue;
      const number = words.find(m => /^\d/.test(m[0]));
      const keyword = words.find((m,i) => i > 0 && /^\p{Lu}/u.test(m[0]));
      const center = number || keyword || words.slice(1).sort((a,b) => b[0].length - a[0].length)[0];
      const pos = words.indexOf(center);
      const last = !number && pos + 1 < words.length && !/[,;:]/.test(line.slice(center.index,words[pos+1].index)) ? words[pos+1] : center;
      const end = last.index + last[0].length;
      add(line.slice(0, center.index) + '…' + line.slice(end),line.slice(center.index,end),line,number?'number':'phrase');
    }
    return bank;
  }

  function makeQuestions() {
    const bank = candidates(notes.value);
    const options = shuffle(bank);
    return options.slice(0, Number($('#amount').value)).map(q => {
      const pool = new Map();
      for (const other of options) {
        if (other.kind !== q.kind || normal(other.answer) === normal(q.answer)) continue;
        if (normal(q.prompt).includes(normal(other.answer))) continue;
        pool.set(normal(other.answer),other.answer);
        if (pool.size === 3) break;
      }
      return {...q,choices:pool.size >= 2 ? shuffle([q.answer,...pool.values()]) : []};
    });
  }

  function jump(el) {
    el.tabIndex = -1;
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'start'});
  }
  function edit() {
    clearTest();
    jump($('#quiz'));
  }
  function render(list) {
    questions = list;
    test.replaceChildren();
    lesson.hidden = true;
    test.hidden = false;
    feedback('Chọn đáp án hoặc điền phần còn thiếu theo bài học. Điền từ cần đúng dấu tiếng Việt.');
    const heading = node('h3','Bài kiểm tra · ' + list.length + ' câu');
    test.append(heading);
    list.forEach((q,i) => {
      const field = node('fieldset');
      field.append(node('legend',(i+1) + '. ' + q.prompt));
      if (q.choices.length) {
        const wrap = node('div','','answers');
        q.choices.forEach((choice,j) => {
          const label = node('label','','answer'), radio = node('input');
          radio.type = 'radio';
          radio.required = true;
          radio.name = 'q'+i;
          radio.value = choice;
          label.append(radio,String.fromCharCode(65+j)+'. '+choice);
          wrap.append(label);
        });
        field.append(wrap);
      } else {
        const input = node('input');
        input.required = true;
        input.name = 'q'+i;
        input.placeholder = 'Điền đáp án';
        input.setAttribute('aria-label','Đáp án câu ' + (i+1));
        input.autocomplete = 'off';
        field.append(input);
      }
      test.append(field);
    });
    const actions = node('div','','quiz-actions');
    const submit = node('button','Chấm bài','button primary');
    submit.type = 'submit';
    actions.append(submit,action('Sửa bài học',edit));
    test.append(actions);
    jump($('#quiz'));
  }
  lesson.addEventListener('submit',event => {
    event.preventDefault();
    const list = makeQuestions();
    if (!list.length) return feedback('Hãy thêm câu đầy đủ hoặc viết từng dòng theo mẫu “Khái niệm: định nghĩa” hay “F = m × a”.',true);
    render(list);
  });
  const resultKey = 'vhd-quiz-last';
  try { $('#last-result').textContent = localStorage.getItem(resultKey) || ''; } catch {}
  test.addEventListener('submit',event => {
    event.preventDefault();
    const answers = new FormData(test), missed = [];
    const fields = test.querySelectorAll('fieldset');
    questions.forEach((q,i) => {
      const norm = s => q.kind === 'formula' ? s.normalize('NFC').replace(/\s/g,'').replace(/[×·]/g,'*') : normal(s);
      const correct = norm(answers.get('q'+i)) === norm(q.answer);
      if (!correct) missed.push(q);
      fields[i].disabled = true;
      const info = node('div','',correct?'feedback':'feedback wrong');
      info.append(node('strong',(correct?'Đúng · ':'Đáp án · ') + q.answer),node('p','Trong bài: ' + q.source));
      fields[i].append(info);
    });
    const count = questions.length - missed.length;
    const score = count + '/' + questions.length + ' câu đúng · ' + Math.round(100*count/questions.length) + '%';
    const heading = test.querySelector('h3');
    heading.textContent = score;
    const actions = test.querySelector('.quiz-actions');
    actions.replaceChildren();
    if (missed.length) actions.append(action('Ôn lại ' + missed.length + ' câu sai', () => render(shuffle(missed))));
    actions.append(action('Tạo đề mới',() => render(makeQuestions())),action('Đổi bài học',edit));
    const msg = 'Lần gần nhất · ' + fullTime.format(new Date()) + ' · ' + score;
    $('#last-result').textContent = msg;
    try { localStorage.setItem(resultKey,msg); } catch {}
    feedback(missed.length ? 'Xem lại câu gốc bên dưới từng đáp án.' : 'Bạn đã trả lời đúng tất cả các câu!');
    jump($('#quiz'));
  });
})();

