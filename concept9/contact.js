(() => {
 const byId = id => document.getElementById(id)
 const form = byId('consult')
 const fields = form.elements
 const review = byId('review')
 const online = form.dataset.delivery === 'online'
 const buttons = [...document.querySelectorAll('.ways button')]
 const topic = new URLSearchParams(location.search).get('topic')
 if (/^[0-4]$/.test(topic)) fields.topic.selectedIndex = Number(topic) + 1
 if (online) {
   byId('how').textContent = 'Review your request before sending it to the firm. Please leave out confidential details.'
   byId('reviewNote').textContent = 'Check your contact details before sending your request.'
 }
 buttons.forEach(button => button.addEventListener('click', () => {
   for (const option of buttons) {
     option.setAttribute('aria-pressed', String(button === option))
     byId(option.getAttribute('aria-controls')).hidden = button !== option
   }
   const panel = byId(button.getAttribute('aria-controls'))
   const heading = [...panel.querySelectorAll('h2')].find(h => h.getClientRects().length)
   if (heading) {
     heading.tabIndex = -1
     heading.focus({preventScroll:true})
   }
   if (panel.getBoundingClientRect().top < document.querySelector('header').offsetHeight) panel.scrollIntoView({block:'start'})
 }))
 function replyChanged() {
   const email = fields.reply.value === 'Email'
   const sms = fields.reply.value === 'Text message'
   fields.phone.required = !email
   fields.email.required = email
   byId('phoneHint').textContent = email ? ' (optional)' : ''
   byId('emailHint').textContent = email ? '' : ' (optional)'
   byId('smsPermission').hidden = !sms
   fields.sms_consent.required = sms
   if (!sms) fields.sms_consent.checked = false
 }
 fields.reply.addEventListener('change', replyChanged)
 replyChanged()
 fields.phone.addEventListener('input', () => fields.phone.setCustomValidity(''))
 const reveal = panel => {
   form.hidden = panel !== form
   review.hidden = panel !== review
   panel.querySelector('h2').focus({preventScroll:true})
   panel.scrollIntoView({block:'start'})
 }
 let data
 form.addEventListener('submit', event => {
   event.preventDefault()
   const phone = fields.phone.value.trim()
   if ((fields.phone.required || phone) && (!/^[+(). 0-9-]+$/.test(phone) || !/^[0-9]{7,15}$/.test(phone.replace(/[^0-9]/g,'')))) {
     fields.phone.setCustomValidity('Please enter a valid phone number.')
     fields.phone.reportValidity()
     return
   }
   data = new FormData(form)
   const lines = ['I’d like a free consultation about '+fields.topic.value.toLowerCase()+'.',
     'Name: '+fields.name.value.trim(), 'Preferred reply: '+fields.reply.value,
     phone && 'Phone: '+phone, fields.email.value && 'Email: '+fields.email.value,
     fields.sms_consent.checked && 'I agree to receive texts about this request.',
     fields.message.value.trim()].filter(Boolean)
   byId('summary').textContent = lines.join('\n')
   byId('response').textContent = ''
   byId('copy').hidden = online
   byId('send').hidden = !online
   byId('draft').hidden = online
   if (!online) {
     const separator = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?'
     byId('draft').href = 'sms:+17135752903'+separator+'body='+encodeURIComponent(lines.join('\n'))
   }
   data.set('message', [lines[0],lines[2],fields.message.value.trim()].join('\n'))
   reveal(review)
 })
 byId('copy').onclick = async () => {
   try {
     await navigator.clipboard.writeText(byId('summary').textContent)
     byId('response').textContent = 'Copied to your clipboard. Nothing has been sent.'
   } catch {
     const selection = window.getSelection()
     selection.selectAllChildren(byId('summary'))
     byId('response').textContent = 'Use Copy to save the selected text.'
   }
 }
 byId('edit').onclick = () => {
   byId('draft').removeAttribute('href')
   byId('summary').textContent = ''
   reveal(form)
 }
 byId('send').onclick = async () => {
   if (!online || !data || byId('send').disabled) return
   byId('send').disabled = byId('edit').disabled = true
   byId('response').textContent = 'Sending…'
   try {
     const result = await fetch(form.action,{method:'POST',body:data,redirect:'error',signal:AbortSignal.timeout(15000)})
     if (!result.ok || (await result.json()).ok !== true) throw Error()
     form.reset()
     replyChanged()
     data = null
     byId('summary').textContent = ''
     byId('reviewNote').hidden = byId('send').hidden = byId('edit').hidden = true
     byId('response').textContent = 'Thank you. Your request was sent to the firm.'
   } catch {
     byId('response').textContent = 'We couldn’t confirm delivery. Your details are still here. Please call 713-575-2903 for assistance.'
     byId('send').disabled = byId('edit').disabled = false
   }
 }
 form.querySelector('button[type=submit]').disabled = false
})()
