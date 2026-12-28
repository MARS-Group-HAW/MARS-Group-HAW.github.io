const menu = document.getElementById('menu')
const nav = document.getElementById('navigation')
function toggleMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
nav.onclick = event => { if (event.target.closest('a')) toggleMenu(false) }
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
const students = document.querySelector('.students-menu')
if (students) {
  document.addEventListener('click', event => {
    if (!students.contains(event.target)) students.open = false
  })
  document.addEventListener('focusin', event => {
    if (!students.contains(event.target)) students.open = false
  })
  students.addEventListener('keydown', event => {
    if (event.key === 'Escape' && students.open) {
      event.stopPropagation()
      students.open = false
      students.querySelector('summary').focus()
    }
  })
}
