<script setup lang="ts">
import type { Customer } from '@/service/CustomerService'
import { FilterMatchMode, FilterOperator } from '@diatonicvue/core/api'
import { onMounted, ref } from 'vue'
import { CustomerService } from '@/service/CustomerService'

type CustomerWithDate = Omit<Customer, 'date'> & { date: string | Date }

const customers = ref<CustomerWithDate[]>([])
const selectedCustomers = ref(null)
const filters = ref({
  'global': {
    value: null,
    matchMode: FilterMatchMode.CONTAINS,
  },
  'name': {
    operator: FilterOperator.AND,
    constraints: [
      {
        value: null,
        matchMode: FilterMatchMode.STARTS_WITH,
      },
    ],
  },
  'country.name': {
    operator: FilterOperator.AND,
    constraints: [
      {
        value: null,
        matchMode: FilterMatchMode.STARTS_WITH,
      },
    ],
  },
  'representative': {
    value: null,
    matchMode: FilterMatchMode.IN,
  },
  'date': {
    operator: FilterOperator.AND,
    constraints: [
      {
        value: null,
        matchMode: FilterMatchMode.DATE_IS,
      },
    ],
  },
  'balance': {
    operator: FilterOperator.AND,
    constraints: [
      {
        value: null,
        matchMode: FilterMatchMode.EQUALS,
      },
    ],
  },
  'status': {
    operator: FilterOperator.OR,
    constraints: [
      {
        value: null,
        matchMode: FilterMatchMode.EQUALS,
      },
    ],
  },
  'activity': {
    value: null,
    matchMode: FilterMatchMode.BETWEEN,
  },
  'verified': {
    value: null,
    matchMode: FilterMatchMode.EQUALS,
  },
})
const loading = ref(true)

function formatDate(value: Date | string) {
  const date = typeof value === 'string'
    ? new Date(value)
    : value
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })
}
function getSeverity(status: string) {
  switch (status) {
    case 'unqualified':
      return 'danger'
    case 'qualified':
      return 'success'
    case 'new':
      return 'info'
    case 'negotiation':
      return 'warn'
    case 'renewal':
      return undefined
  }
}

onMounted(() => {
  CustomerService.getCustomersLarge().then((data) => {
    customers.value = data.map(customer => ({
      ...customer,
      date: new Date(customer.date),
    }))
    loading.value = false
  })
})
</script>

<template>
  <section class="landing-themes py-20">
    <div class="section-header">
      Components
    </div>
    <p class="section-detail">
      The most complete UI component library for Vue.js based on a design-agnostic infrastructure.
    </p>
    <div class="themes-main flex mt-16 justify-center px-8 lg:px-20">
      <div class="box overflow-hidden z-10 p-8 table-container">
        <DataTable
          v-model:selection="selectedCustomers"
          v-model:filters="filters"
          :value="customers"
          :paginator="true"
          :rows="5"
          data-key="id"
          :row-hover="true"
          filter-display="menu"
          :loading="loading"
          paginator-template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
          :global-filter-fields="['name', 'country.name', 'representative.name', 'status']"
        >
          <template #header>
            <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center">
              <span class="text-xl font-bold">Customers</span>
              <IconField class="mt-4 sm:mt-0 w-full sm:w-auto">
                <InputIcon>
                  <i class="di di-search" />
                </InputIcon>
                <InputText v-model="filters.global.value" placeholder="Search" class="w-full" />
              </IconField>
            </div>
          </template>
          <template #empty>
            No customers found.
          </template>
          <template #loading>
            Loading customers data. Please wait.
          </template>
          <Column selection-mode="multiple" style="width: 3rem" />
          <Column field="name" header="Name" sortable style="min-width: 14rem">
            <template #body="{ data }">
              {{ data.name }}
            </template>
          </Column>
          <Column field="country.name" header="Country" sortable style="min-width: 14rem">
            <template #body="{ data }">
              <div class="flex items-center gap-2">
                <img alt="flag" src="https://primefaces.org/cdn/primevue/images/flag/flag_placeholder.png" :class="`flag flag-${data.country.code}`" style="width: 24px">
                <span>{{ data.country.name }}</span>
              </div>
            </template>
          </Column>
          <Column header="Agent" sortable sort-field="representative.name" style="min-width: 14rem">
            <template #body="{ data }">
              <div class="flex items-center gap-2">
                <img :alt="data.representative.name" :src="`https://primefaces.org/cdn/primevue/images/avatar/${data.representative.image}`" width="32">
                <span>{{ data.representative.name }}</span>
              </div>
            </template>
          </Column>
          <Column field="date" header="Date" sortable data-type="date" style="min-width: 8rem">
            <template #body="{ data }">
              {{ formatDate(data.date) }}
            </template>
          </Column>
          <Column field="balance" header="Balance" sortable data-type="numeric" style="min-width: 8rem">
            <template #body="{ data }">
              {{ formatCurrency(data.balance) }}
            </template>
          </Column>
          <Column field="status" header="Status" sortable style="min-width: 10rem">
            <template #body="{ data }">
              <Tag :value="data.status" :severity="getSeverity(data.status)" class="text-sm font-bold" />
            </template>
          </Column>
          <Column field="activity" header="Activity" sortable style="min-width: 6rem">
            <template #body="{ data }">
              <ProgressBar :value="data.activity" :show-value="false" style="height: 7px" />
            </template>
          </Column>
          <Column header-style="min-width: 4rem; text-align: center" body-style="text-align: center; overflow: visible">
            <template #body>
              <Button type="button" icon="di di-cog" text />
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
  </section>
</template>
