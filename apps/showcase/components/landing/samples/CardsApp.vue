<script setup lang="ts">
import type { FileUploadSelectEvent, FileUploadUploadEvent } from 'diatonicvue/fileupload'
import { useDiatonicVue } from 'diatonicvue/config'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'

defineOptions({ name: 'Cards' })
const toast = useToast()
const $diatonicvue = useDiatonicVue()

const files = ref<File[]>([])
const totalSize = ref(0)
const totalSizePercent = ref(0)
const jobApplication = ref(false)
const userProfiles = ref('Chilling')
const userProfilesOptions = ref(['Chilling', 'Do Not Disturb'])
const userProfilesValues = ref([true, true, false, false, true, false])
const forgotPasswordOTP = ref('023')
const priceRange = ref([0, 10000])
const priceRangePopularSpecs = ref([
  {
    value: 'Furnished',
    checked: true,
  },
  {
    value: 'Unfurnished',
    checked: false,
  },
  {
    value: 'Detached',
    checked: true,
  },
  {
    value: 'Underfloor heating',
    checked: false,
  },
  {
    value: 'Balcony',
    checked: true,
  },
  {
    value: 'Duplex',
    checked: false,
  },
  {
    value: 'Triplex',
    checked: false,
  },
  {
    value: 'Garden',
    checked: false,
  },
  {
    value: 'Central location',
    checked: false,
  },
  {
    value: 'Sea view',
    checked: true,
  },
])
const priceRangePopularSpecsChecked = ref([
  'Furnished',
  'Detached',
  'Balcony',
  'Sea view',
])
const userSelectButtonOptions = ref(['Joined', 'Hosted'])
const selectedUserSelectButtonOption = ref('Joined')
const darkMode = ref(false)
const emailChips = ref([])
const memberSelectedTypes = ref(['O', 'E', 'V'])
const memberTypes = ref([
  {
    name: 'Owner',
    code: 'O',
  },
  {
    name: 'Editor',
    code: 'E',
  },
  {
    name: 'Viewer',
    code: 'V',
  },
])
const copiedText = ref('https://www.example.com/shared-files/user123/document-collection/file12345')
const documentName = ref('Aura Theme')
const filesTag = ref(['ui', 'redesign', 'dashboard'])
const selectedPermission = ref('Everyone')
const permissions = ref([
  {
    name: 'Everyone',
    icon: 'di di-globe',
    key: 'E',
  },
  {
    name: 'Admins only',
    icon: 'di di-users',
    key: 'A',
  },
])

function onRemoveTemplatingFile(file: File, removeFileCallback: (index: number) => void, index: number) {
  removeFileCallback(index)
  totalSize.value -= parseInt(formatSize(file.size))
  totalSizePercent.value = totalSize.value / 10
}
function onSelectedFiles(event: FileUploadSelectEvent) {
  files.value = event.files as File[]
  files.value.forEach((file) => {
    totalSize.value += parseInt(formatSize(file.size))
  })
}
function uploadEvent(callback: () => void) {
  totalSizePercent.value = totalSize.value / 10
  callback()
}
function onTemplatedUpload(_event?: FileUploadUploadEvent) {
  toast.add({
    severity: 'info',
    summary: 'Success',
    detail: 'File Uploaded',
    life: 3000,
  })
}
function formatSize(bytes: number) {
  const k = 1024
  const dm = 3
  const sizes = $diatonicvue.config.locale.fileSizeTypes
  if (bytes === 0) {
    return `0 ${sizes[0]}`
  }
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const formattedSize = parseFloat((bytes / k ** i).toFixed(dm))
  return `${formattedSize} ${sizes[i]}`
}
function search() {}
</script>

<template>
  <div class="flex-1 h-full overflow-y-auto overflow-x-clip overflow-hidden border border-surface rounded-2xl p-6">
    <div class="text-color text-2xl font-medium leading-8">
      Cards
    </div>
    <div class="mt-1 text-muted-color leading-6">
      You can make cards using Aura like below 👇
    </div>
    <div class="mt-6 flex flex-wrap items-start gap-6">
      <div class="flex-1 flex flex-col gap-6">
        <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
          <div class="flex items-center gap-3">
            <OverlayBadge severity="danger" class="w-fit">
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/main-avatar.png" size="large" class="rounded-lg overflow-hidden flex" />
            </OverlayBadge>
            <div>
              <div class="font-medium text-color leading-6">
                Jacob Jones
              </div>
              <div class="mt-1 text-muted-color leading-5">
                hi@jacobjones.co
              </div>
            </div>
          </div>
          <div class="flex items-center gap-6">
            <div class="text-sm leading-5 text-color">
              14.k <span class="text-muted-color">Followers</span>
            </div>
            <div class="text-sm leading-5 text-color">
              359 <span class="text-muted-color">Following</span>
            </div>
          </div>
          <p class="text-sm text-muted-color leading-5 mb-0">
            Meet Jacob Jones, the whimsical adventurer on a quest for life's quirks. From sock mysteries to subway adventures, join him for a laughter-filled journey!
          </p>
          <div class="flex items-center justify-between gap-2">
            <div class="text-sm leading-5 text-color font-medium">
              Mutual Friends
            </div>
            <AvatarGroup>
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar1.png" size="small" class="rounded-lg overflow-hidden" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar9.jpg" size="small" class="rounded-lg overflow-hidden" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar11.jpg" size="small" class="rounded-lg overflow-hidden" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar13.jpg" size="small" class="rounded-lg overflow-hidden" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar5.png" size="small" class="rounded-lg overflow-hidden" />
              <Avatar label="+99" size="small" class="rounded-lg overflow-hidden text-xs" />
            </AvatarGroup>
          </div>
          <SelectButton
            v-model="selectedUserSelectButtonOption"
            :options="userSelectButtonOptions"
            :pt="{
              root: {
                class: 'w-full',
              },
              pcbutton: {
                root: {
                  class: 'flex-1',
                },
              },
            }"
          />
          <div class="flex flex-col gap-4">
            <div class="p-2 rounded-2xl flex items-center gap-3 bg-emphasis">
              <OverlayBadge severity="danger" class="w-fit">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/main-avatar.png" class="rounded-lg overflow-hidden w-10 h-10 block" />
              </OverlayBadge>
              <div class="flex-1">
                <div class="text-color text-sm font-medium leading-5">
                  Jacob Jones
                </div>
                <div class="mt-1 text-muted-color text-xs leading-4">
                  hi@jacobjones.co
                </div>
              </div>
              <Button label="Join" />
            </div>
            <div class="p-2 rounded-2xl flex items-center gap-3 bg-emphasis">
              <OverlayBadge severity="danger" class="w-fit">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar9.jpg" class="rounded-lg overflow-hidden w-10 h-10 flex" />
              </OverlayBadge>
              <div class="flex-1">
                <div class="text-color text-sm font-medium leading-5">
                  Courtney Henry
                </div>
                <div class="mt-1 text-muted-color text-xs leading-4">
                  cou.henry41@courtney.co
                </div>
              </div>
              <Button label="Join" />
            </div>
          </div>
        </div>
        <div class="border border-surface rounded-3xl p-6">
          <div class="flex items-center gap-3 p-3 border border-surface rounded-xl shadow-[0px_1px_2px_0px_rgba(18,18,23,0.05)]">
            <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/main-avatar.png" class="rounded-lg overflow-hidden w-14 h-14" />
            <div class="flex-1">
              <div class="text-color font-medium leading-7">
                Jacob Jones
              </div>
              <div class="text-muted-color text-sm mt-1">
                hi@jacobjones.co
              </div>
            </div>
            <Button icon="di di-bell" severity="contrast" text />
          </div>
          <div class="mt-4 flex flex-col gap-1">
            <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
              <i class="di di-envelope text-lg w-7 h-7 flex items-center justify-center" />
              <div class="font-medium leading-normal flex-1 text-left">
                Messages
              </div>
            </button>
            <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
              <i class="di di-cog text-lg w-7 h-7 flex items-center justify-center" />
              <div class="font-medium leading-normal flex-1 text-left">
                Settings
              </div>
            </button>
            <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
              <i class="di di-sync text-lg w-7 h-7 flex items-center justify-center" />
              <div class="font-medium leading-normal flex-1 text-left">
                Switch Accounts
              </div>
            </button>
            <button class="w-full flex items-center gap-2 text-color p-2 bg-transparent hover:bg-emphasis active:bg-surface-200 dark:active:bg-surface-700 cursor-pointer rounded-lg transition-all select-none">
              <i class="di di-sign-in text-lg w-7 h-7 flex items-center justify-center" />
              <div class="font-medium leading-normal flex-1 text-left">
                Log out
              </div>
            </button>
          </div>
          <Divider />
          <div class="w-full flex items-center gap-2 text-color p-2 bg-transparent cursor-pointer rounded-lg transition-all select-none">
            <i
              class="di text-lg w-7 h-7 flex items-center justify-center"
              :class="{
                'di-moon': !darkMode,
                'di-sun': darkMode,
              }"
            />
            <div class="font-medium leading-normal flex-1 text-left">
              Switch to {{ darkMode ? 'Light' : 'Dark' }}
            </div>
            <ToggleSwitch v-model="darkMode" />
          </div>
        </div>
        <div class="border border-surface rounded-3xl">
          <div class="pt-6 px-6 flex flex-col gap-6">
            <div class="flex items-start gap-2 justify-between">
              <div>
                <div class="text-2xl text-color font-medium">
                  Data Analyst
                </div>
                <div class="mt-2 text-color">
                  Data Insights Ltd.
                </div>
              </div>
              <Button :icon="jobApplication ? 'di di-bookmark-fill' : 'di di-bookmark'" severity="secondary" variant="outlined" rounded @click="jobApplication = !jobApplication" />
            </div>
            <div class="flex flex-wrap gap-1 items-center justify-between">
              <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                <i class="di di-users text-xl" />
                <div class="font-medium leading-none">
                  Senior
                </div>
              </div>
              <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                <i class="di di-stopwatch text-xl" />
                <div class="font-medium leading-none">
                  Full-Time
                </div>
              </div>
              <div class="flex items-center gap-2 whitespace-nowrap text-muted-color">
                <i class="di di-money-bill text-xl" />
                <div class="font-medium leading-none">
                  $80,000
                </div>
              </div>
            </div>
            <p class="leading-6 text-muted-color mb-0">
              Expert in data analysis? Join Data Insights Ltd. as a senior data analyst. Lead in the world of data with us!
            </p>
            <div class="flex flex-wrap gap-2 items-center">
              <Tag value="Data Analysis" rounded class="font-normal" />
              <Tag value="Analytics" rounded class="font-normal" />
              <Tag value="Big Data" rounded class="font-normal" />
            </div>
          </div>
          <div class="p-1 mt-4">
            <button class="p-4 rounded-3xl w-full bg-emphasis transition-all text-color hover:text-color-emphasis flex items-center gap-2 justify-between cursor-pointer">
              <div class="flex items-center [&>*]:-mr-2">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar11.jpg" size="small" shape="circle" />
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar10.jpg" size="small" shape="circle" />
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar12.jpg" size="small" shape="circle" />
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar9.jpg" size="small" shape="circle" />
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar5.png" size="small" shape="circle" />
              </div>
              <div class="flex items-center gap-2">
                <div class="font-medium leading-6">
                  12 Applicants
                </div>
                <i class="di di-arrow-right" />
              </div>
            </button>
          </div>
        </div>
      </div>
      <div class="flex-1 flex flex-col gap-6">
        <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
          <div class="flex items-center gap-2 text-color">
            <i class="di di-cloud-upload text-xl" />
            <div class="flex-1 font-medium leading-6">
              Upload Files
            </div>
            <Button icon="di di-times" text rounded />
          </div>
          <div>
            <label for="document-name" class="text-color font-medium leading-6">Document Name </label>
            <InputText id="document-name" v-model="documentName" class="mt-2 w-full" />
          </div>
          <div>
            <label class="text-color font-medium leading-6">Upload Files</label>
            <FileUpload
              name="demo[]"
              url="/api/upload"
              :pt="{
                root: {
                  class: 'bg-transparent border-dashed mt-2',
                },
                content: {
                  class: 'p-0',
                },
              }"
              accept="image/*"
              :max-file-size="1000000"
              @upload="onTemplatedUpload($event)"
              @select="onSelectedFiles"
            >
              <template #header="{ chooseCallback, uploadCallback, clearCallback, files, uploadedFiles }">
                <div v-if="files.length > 0 || uploadedFiles.length > 0" class="flex w-full flex-wrap justify-between items-center flex-1 gap-4 border-b border-surface pb-4">
                  <div class="flex gap-2">
                    <Button icon="di di-images" rounded variant="outlined" severity="secondary" @click="chooseCallback()" />
                    <Button icon="di di-cloud-upload" rounded variant="outlined" severity="success" :disabled="!files || files.length === 0" @click="uploadEvent(uploadCallback)" />
                    <Button icon="di di-times" rounded variant="outlined" severity="danger" :disabled="!files || files.length === 0" @click="clearCallback()" />
                  </div>
                </div>
                <div v-if="files.length <= 0 && uploadedFiles.length <= 0" class="flex flex-col items-center justify-center p-6 cursor-pointer" @click="chooseCallback()">
                  <i class="di di-cloud-upload text-4xl text-color" />
                  <div class="text-sm text-color font-medium mt-2">
                    Click to upload <span class="text-muted-color">or and drop</span>
                  </div>
                  <p class="mt-2 mb-0 text-sm text-muted-color text-center">
                    PDF, JPG, PNG, JPEG, DOC, CSV, XML, XMLX, XLS, XLSX (max 10MB)
                  </p>
                </div>
              </template>
              <template #content="{ files, uploadedFiles, removeUploadedFileCallback, removeFileCallback }">
                <div v-if="files.length > 0" class="px-4 py-0">
                  <h5 class="m-0 mb-2">
                    Pending
                  </h5>
                  <div class="flex flex-wrap gap-2 grow overflow-auto max-h-[210px]">
                    <div v-for="(file, index) of files" :key="file.name + file.type + file.size" class="card max-w-[120px] p-2! m-0 flex flex-col border-1 surface-border items-center gap-2 text-center">
                      <div>
                        <img role="presentation" :alt="file.name" :src="file.objectURL" width="100" height="50">
                      </div>
                      <span class="font-semibold max-w-[100px] text-ellipsis whitespace-nowrap overflow-hidden">{{ file.name }}</span>
                      <span class="text-sm text-muted-color">{{ formatSize(file.size) }}</span>
                      <div class="grow flex flex-col gap-2 justify-end">
                        <Badge value="Pending" severity="warning" />
                        <Button icon="di di-times text-sm leading-none" class="text-sm! leading-none!" label="Cancel" text severity="danger" @click="onRemoveTemplatingFile(file, removeFileCallback, index)" />
                      </div>
                    </div>
                  </div>
                </div>

                <div v-if="uploadedFiles.length > 0" class="px-4 py-0">
                  <h5 class="m-0 mb-2">
                    Completed
                  </h5>
                  <div class="flex flex-wrap gap-2">
                    <div v-for="(file, index) of uploadedFiles" :key="file.name + file.type + file.size" class="card max-w-[120px] p-2! m-0 flex flex-col border-1 surface-border items-center gap-2 text-center">
                      <div>
                        <img role="presentation" :alt="file.name" :src="file.objectURL" width="100" height="50">
                      </div>
                      <span class="font-semibold max-w-[100px] text-ellipsis whitespace-nowrap overflow-hidden">{{ file.name }}</span>
                      <span class="text-sm text-muted-color">{{ formatSize(file.size) }}</span>
                      <div class="grow flex flex-col gap-2 justify-end">
                        <Badge value="Completed" class="mt-3" severity="success" />
                        <Button icon="di di-times text-sm leading-none" class="text-sm! leading-none!" label="Cancel" text severity="danger" @click="removeUploadedFileCallback(index)" />
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </FileUpload>
          </div>
          <div>
            <label class="text-color font-medium leading-6">Tag (Optional)</label>
            <AutoComplete v-model="filesTag" class="w-full mt-2" input-id="multiple-ac-2" multiple :typeahead="false" @complete="search" />
          </div>
          <div class="flex items-center gap-2">
            <label v-for="permission in permissions" :key="permission.key" :for="permission.key" class="cursor-pointer flex-1 flex items-center gap-1 p-2 rounded-border border border-surface hover:bg-emphasis transition-all select-none">
              <i class="text-color" :class="permission.icon" />
              <div class="flex-1 text-sm leading-5 text-color">{{ permission.name }}</div>
              <RadioButton v-model="selectedPermission" :input-id="permission.key" variant="filled" name="dynamic" :value="permission.name" />
            </label>
          </div>
          <div class="flex items-center gap-2">
            <Button label="Cancel" variant="outlined" class="flex-1" />
            <Button label="Upload" class="flex-1" />
          </div>
        </div>
        <div class="border border-surface rounded-3xl p-6">
          <div class="flex items-start justify-between gap-1">
            <div class="flex items-center gap-x-2 gap-y-1 flex-wrap flex-1">
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar1.png" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar2.png" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar9.jpg" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar11.jpg" size="small" shape="circle" />
              <div class="w-full" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar5.png" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar13.jpg" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar7.png" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar8.png" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar10.jpg" size="small" shape="circle" />
              <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar12.jpg" size="small" shape="circle" />
            </div>
            <Button icon="di di-arrow-up-right" rounded text />
          </div>
          <div class="text-2xl font-medium text-color mt-6 leading-8">
            That's your avatar
          </div>
          <div class="leading-6 text-muted-color mt-2">
            Easy to use! place it, watch it.
          </div>
        </div>
        <div class="border border-surface rounded-3xl p-6 flex flex-col gap-6">
          <div class="flex items-center justify-between gap-2">
            <div class="text-2xl font-medium leading-8 flex-1">
              Add Member
            </div>
            <Button icon="di di-times" rounded text severity="secondary" />
          </div>
          <div>
            <div class="text-muted-color leading-6">
              Email
            </div>
            <div class="flex items-start gap-3 mt-2">
              <AutoComplete v-model="emailChips" input-id="multiple-ac-2" class="flex-1" multiple :typeahead="false" @complete="search" />
              <Button label="Invite" />
            </div>
          </div>
          <div>
            <div class="font-medium leading-6 text-muted-color">
              Members
            </div>
            <div class="mt-4 flex flex-col gap-4">
              <div class="flex items-center gap-2 justify-between">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar8.png" class="w-9 h-9" shape="circle" />
                <div class="flex-1">
                  <div class="text-sm font-medium text-color leading-5">
                    Brook Simmons
                  </div>
                  <div class="text-sm text-muted-color leading-5 line-clamp-4">
                    brook.sim42@diatonicvue.org
                  </div>
                </div>
                <Select
                  v-model="memberSelectedTypes[0]"
                  :options="memberTypes"
                  option-label="name"
                  placeholder="Select"
                  class="w-16!"
                  :pt="{
                    root: { class: 'border-0! shadow-none!' },
                    label: { class: 'p-0! text-muted-color! text-sm!' },
                    dropdown: { class: 'p-0! w-auto!' },
                    dropdownicon: { class: 'w-3! h-3!' },
                    option: { class: 'text-sm! px-2! py-1!' },
                  }"
                />
              </div>
              <div class="flex items-center gap-2 justify-between">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar13.jpg" class="w-9 h-9" shape="circle" />
                <div class="flex-1">
                  <div class="text-sm font-medium text-color leading-5">
                    Dianne Russell
                  </div>
                  <div class="text-sm text-muted-color leading-5 line-clamp-4">
                    di.russ23@diatonicvue.org
                  </div>
                </div>
                <Select
                  v-model="memberSelectedTypes[1]"
                  :options="memberTypes"
                  option-label="name"
                  placeholder="Select"
                  class="w-16!"
                  :pt="{
                    root: { class: 'border-0! shadow-none!' },
                    label: { class: 'p-0! text-muted-color! text-sm!' },
                    dropdown: { class: 'p-0! w-auto!' },
                    dropdownicon: { class: 'w-3! h-3!' },
                    option: { class: 'text-sm! px-2! py-1!' },
                  }"
                />
              </div>
              <div class="flex items-center gap-2 justify-between">
                <Avatar image="https://www.primefaces.org/cdn/primevue/images/landing/apps/avatar12.jpg" class="w-9 h-9" shape="circle" />
                <div class="flex-1">
                  <div class="text-sm font-medium text-color leading-5">
                    Jacob Jones
                  </div>
                  <div class="text-sm text-muted-color leading-5 line-clamp-4">
                    jac.jon87@diatonicvue.org
                  </div>
                </div>
                <Select
                  v-model="memberSelectedTypes[2]"
                  :options="memberTypes"
                  option-label="name"
                  placeholder="Select"
                  class="w-16!"
                  :pt="{
                    root: { class: 'border-0! shadow-none!' },
                    label: { class: 'p-0! text-muted-color! text-sm!' },
                    dropdown: { class: 'p-0! w-auto!' },
                    dropdownicon: { class: 'w-3! h-3!' },
                    option: { class: 'text-sm! px-2! py-1!' },
                  }"
                />
              </div>
            </div>
          </div>
          <div>
            <div class="font-medium leading-6 text-muted-color">
              Copy Link
            </div>
            <div class="flex items-center gap-3 mt-2">
              <InputText v-model="copiedText" type="text" class="flex-1" read-only />
              <Button label="Copy" severity="secondary" />
            </div>
          </div>
        </div>
      </div>
      <div class="flex-1 flex flex-wrap gap-6">
        <div class="flex-1 border border-surface rounded-3xl p-6">
          <div class="text-color font-medium leading-6 mb-4">
            User Profiles
          </div>
          <SelectButton
            v-model="userProfiles"
            :options="userProfilesOptions"
            :pt="{
              root: {
                class: 'w-full',
              },
              pcbutton: {
                root: {
                  class: 'flex-1',
                },
              },
            }"
          />
          <div class="flex flex-col gap-4 mt-6">
            <div class="flex items-center gap-3">
              <i class="di di-volume-down text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Sound
              </div>
              <ToggleSwitch v-model="userProfilesValues[0]" />
            </div>
            <div class="flex items-center gap-3">
              <i class="di di-wifi text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Wi-Fi
              </div>
              <ToggleSwitch v-model="userProfilesValues[1]" />
            </div>
            <div class="flex items-center gap-3">
              <i class="di di-moon text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Dark Mode
              </div>
              <ToggleSwitch v-model="userProfilesValues[2]" />
            </div>
            <div class="flex items-center gap-3">
              <i class="di di-map-marker text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Location Services
              </div>
              <ToggleSwitch v-model="userProfilesValues[3]" />
            </div>
            <div class="flex items-center gap-3">
              <i class="di di-shield text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Privacy Settings
              </div>
              <ToggleSwitch v-model="userProfilesValues[4]" />
            </div>
            <div class="flex items-center gap-3">
              <i class="di di-sync text-color text-xl" />
              <div class="leading-6 text-color flex-1">
                Auto Update
              </div>
              <ToggleSwitch v-model="userProfilesValues[5]" />
            </div>
          </div>
        </div>
        <div class="flex-1 border border-surface rounded-3xl p-6 flex flex-col gap-6">
          <div class="font-medium text-color text-2xl text-center">
            Forgot Password
          </div>
          <div>
            <div class="text-muted-color text-lg text-center leading-snug">
              Verification code <br>
              has been sent to email
            </div>
            <div class="rounded-full px-4 py-1 bg-surface-200 dark:bg-surface-800 w-fit mx-auto mt-4 text-color text-lg leading-relaxed">
              u*******m@gmail.com
            </div>
          </div>
          <div class="flex items-center justify-center">
            <Button label="Resend" text />
          </div>
          <div class="flex items-center justify-center">
            <InputOtp
              v-model="forgotPasswordOTP"
              :length="6"
              integer-only
              :pt="{
                root: {
                  class: 'w-full [&>*]:flex-1 [&>*]:min-h-14 [&>*]:text-2xl ',
                },
              }"
            />
          </div>
          <Button label="Change password" />
        </div>
        <div class="border border-surface rounded-3xl p-6">
          <div class="text-color font-medium leading-6 mb-6">
            Price Range
          </div>
          <div>
            <Slider v-model="priceRange" :min="0" range :max="15000" />
          </div>
          <div class="mt-4 flex gap-2">
            <div class="flex-1">
              <label for="price-min-val" class="leading-6 text-color">Min Value</label>
              <InputNumber
                v-model="priceRange[0]"
                :min="0"
                input-id="price-min-val"
                mode="currency"
                currency="USD"
                locale="en-US"
                :pt="{
                  root: {
                    class: '[&>*]:w-full mt-2',
                  },
                }"
              />
            </div>
            <div class="flex-1">
              <label for="price-max-val" class="leading-6 text-color">Max Value</label>
              <InputNumber
                v-model="priceRange[1]"
                input-id="price-max-val"
                mode="currency"
                currency="USD"
                locale="en-US"
                :pt="{
                  root: {
                    class: '[&>*]:w-full mt-2',
                  },
                }"
              />
            </div>
          </div>
          <div class="mt-4">
            <div class="text-color font-medium leading-6 mb-6">
              Popular specs
            </div>
            <div class="flex items-center gap-4 flex-wrap">
              <div v-for="(data, index) of priceRangePopularSpecs" :key="index" class="flex align-items-center">
                <Checkbox v-model="priceRangePopularSpecsChecked" :input-id="data.value" :name="data.value" :value="data.value" />
                <label :for="data.value" class="ml-2">{{ data.value }}</label>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-3 flex-wrap [&>*]:flex-1 mt-6">
            <Button label="Undo" variant="outlined" />
            <Button label="Random" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
