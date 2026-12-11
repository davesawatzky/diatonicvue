<script>
import { getPTOptions } from '@/components/doc/helpers'

export default {
  data() {
    return {
      docs: [
        {
          data: getPTOptions('Skeleton'),
          key: 'Skeleton',
        },
      ],
    }
  },
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <div class="w-full">
      <Skeleton class="mb-2" />
      <Skeleton width="10rem" class="mb-2" />
      <Skeleton width="5rem" class="mb-2" />
      <Skeleton height="2rem" class="mb-2" />
      <Skeleton width="10rem" height="4rem" />
    </div>
  </DocPTViewer>
</template>
