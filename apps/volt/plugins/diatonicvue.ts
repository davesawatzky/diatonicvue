import AnimateOnScroll from 'diatonicvue/animateonscroll'
import DiatonicVue from 'diatonicvue/config'
import ConfirmationService from 'diatonicvue/confirmationservice'
import StyleClass from 'diatonicvue/styleclass'
import ToastService from 'diatonicvue/toastservice'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(DiatonicVue, {
    unstyled: true,
  })
  nuxtApp.vueApp.directive('styleclass', StyleClass)
  nuxtApp.vueApp.directive('animateonscroll', AnimateOnScroll)
  nuxtApp.vueApp.use(ToastService)
  nuxtApp.vueApp.use(ConfirmationService)
})
