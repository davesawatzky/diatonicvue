<script>
export default {
  data() {
    return {
      code: {
        basic: `
<i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
<i class="pi pi-spin pi-cog" style="font-size: 2rem"></i>
`,
      },
    }
  },
}
</script>

<template>
  <DocSectionText v-bind="$attrs">
    <p>Special <i>pi-spin</i> class applies infinite rotation to an icon.</p>
  </DocSectionText>
  <div class="card flex justify-center gap-4">
    <i class="pi pi-spin pi-spinner" style="font-size: 2rem" />
    <i class="pi pi-spin pi-cog" style="font-size: 2rem" />
  </div>
  <DocSectionCode :code="code" hide-toggle-code import-code hide-stack-blitz />
</template>
