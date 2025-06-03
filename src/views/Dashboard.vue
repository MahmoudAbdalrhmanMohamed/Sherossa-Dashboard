<template>
  <div v-if="!loading && data">
    <!--begin::Row-->
    <div class="flex gap-5 md:flex-row flex-col mb-8">
      <!--begin::Col-->
      <div class="w-full">
        <!-- <MixedWidget14
          :data="data"
          widget-classes="w-full h-full"
          widget-color="#CBD4F4"
        /> -->
        <div class="row g-5 g-xl-8">
          <div class="col-xl-3">
            <StatisticsWidget5
              widget-classes="card-xl-stretch mb-xl-8"
              icon-name="chart-simple"
              color="priamry"
              icon-color="primary"
              :title="formatNumber(Number(data.usersCount))"
              description="usersCount"
            ></StatisticsWidget5>
          </div>

          <div class="col-xl-3">
            <StatisticsWidget5
              widget-classes="card-xl-stretch mb-xl-8"
              icon-name="cheque"
              color="dark"
              icon-color="primary"
              :title="formatNumber(Number(data.hairTypesCount))"
              description="hairTypesCount"
            ></StatisticsWidget5>
          </div>

          <div class="col-xl-3">
            <StatisticsWidget5
              widget-classes="card-xl-stretch mb-xl-8"
              icon-name="briefcase"
              color="warning"
              icon-color="white"
              :title="formatNumber(Number(data.productsCount))"
              description="productsCount"
            ></StatisticsWidget5>
          </div>

          <div class="col-xl-3">
            <StatisticsWidget5
              widget-classes="card-xl-stretch mb-xl-8"
              icon-name="chart-pie-simple"
              color="info"
              icon-color="white"
              :title="formatNumber(Number(data.moisturizerCount))"
              description="moisturizerCount"
            ></StatisticsWidget5>
          </div>
          <div class="col-xl-3">
            <StatisticsWidget5
              widget-classes="card-xl-stretch mb-xl-8"
              icon-name="shop"
              color="success"
              icon-color="white"
              :title="formatNumber(Number(data.tipsCount))"
              description="tipsCount"
            ></StatisticsWidget5>
          </div>
        </div>
      </div>
      <!-- <div class="w-full">
        <MixedWidget15
          :data="data"
          widget-classes="w-full h-full"
          widget-color="#CBF8A4"
        />
      </div> -->
      <!--end::Col-->
    </div>
    <!--end::Row-->

    <!-- <WidgetMoney
      @date="(val) => console.log(val)"
      :data="data.reportsData"
      widget-classes="w-full my-8 h-full"
      widget-color="#CBC0A4"
      :height="300"
    /> -->
    <!-- <WidgetMoneyV2
      @date="(val) => console.log(val)"
      :data="data.reportsData"
      widget-classes="w-full my-8 h-full"
      widget-color="#CBC0A4"
      :height="300"
    /> -->
    <WidgetWorkshops
      @date="(val) => console.log(val)"
      :data="data.usersData"
      title="usersData"
      widget-classes="w-full my-8 h-full"
      widget-color="#CBF0F4"
      :height="300"
    />

    <Widget1010
      v-if="data.usersLast.length"
      :usersLatest="data.usersLast"
      widget-classes="card-xl-stretch my-8"
      widget-color="#F7D9E3"
    />
    <Widget1010Tips
      v-if="data.tipsLast.length"
      :usersLatest="data.tipsLast"
      widget-classes="card-xl-stretch my-8"
      widget-color="#CBF8A4"
    />
    <!-- <TablesWidget9 widget-classes="mb-5 mb-xl-10" />

    <div class="row gy-5 g-xl-10">
      <div class="col-xxl-6">
        <ListsWidget5 widget-classes="card-xl-stretch mb-xl-10" />
      </div>

      <div class="col-xxl-6">
        <ListsWidget4 widget-classes="card-xl-stretch mb-5 mb-xl-10" />
      </div>
    </div> -->
  </div>
  <div v-else class="w-full h-screen grid place-items-center">
    <span class="loader"></span>
  </div>
</template>

<script setup>
function formatNumber(num) {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  } else if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  } else {
    return num.toString();
  }
}
import { ref, onMounted, onUnmounted, watch } from "vue";
import LayoutService from "@/core/services/LayoutService";
import MixedWidget12 from "@/components/widgets/mixed/Widget12.vue";
import MixedWidget13 from "@/components/widgets/mixed/Widget13.vue";
import MixedWidget14 from "@/components/widgets/mixed/Widget14.vue";
import MixedWidget15 from "@/components/widgets/mixed/Widget15.vue";
import TablesWidget9 from "@/components/widgets/tables/Widget9.vue";
import ListsWidget5 from "@/components/widgets/lists/Widget5.vue";
import ListsWidget4 from "@/components/widgets/lists/Widget4.vue";
import Widget1010 from "@/components/dashboard-default-widgets/Widget1010.vue";
import Widget1010Tips from "@/components/dashboard-default-widgets/Widget1010Tips.vue";
import WidgetMoney from "@/components/dashboard-default-widgets/WidgetMoney.vue";
import WidgetMoneyV2 from "@/components/dashboard-default-widgets/WidgetMoneyV2.vue";
import WidgetWorkshops from "@/components/dashboard-default-widgets/WidgetWorkshops.vue";
import WidgetMoneyComics from "@/components/dashboard-default-widgets/WidgetMoneyComics.vue";
import StatisticsWidget5 from "@/components/widgets/statsistics/Widget5.vue";

import { LS_CONFIG_NAME_KEY } from "@/stores/config";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
const { locale } = useI18n();
import { useFetch } from "@vueuse/core";
const data = ref();
const isFetching = ref(false);
const loading = ref(false);
const router = useRouter();
onMounted(() => {
  if (!localStorage.getItem(LS_CONFIG_NAME_KEY)) {
    LayoutService.enableSidebar();
  }
});

onUnmounted(() => {
  if (!localStorage.getItem(LS_CONFIG_NAME_KEY)) {
    LayoutService.disableSidebar();
  }
});

const fetching = async () => {
  if (isFetching.value) return;

  const authToken = localStorage.getItem("authToken");
  if (!authToken) {
    console.error("No token found, redirecting to login.");
    router.replace({ name: "sign-in" });
    return;
  }

  isFetching.value = true;

  try {
    loading.value = true;

    const response = await useFetch(
      `${import.meta.env.VITE_APP_API_URL_NEW}/dashboard`,
      {
        method: "GET",
        headers: {
          "X-localization": locale.value,
          Authorization: `Bearer ${authToken}`,
        },
      },
    ).json();

    if (response?.data.value?.status) {
      data.value = response.data.value.data;
    } else if (response?.data.value?.message === "Unauthenticated") {
      console.warn("Unauthenticated, clearing token and redirecting.");
      localStorage.removeItem("authToken");
      router.replace({ name: "sign-in" });
    } else {
      throw new Error(response?.data.value?.message);
    }
  } catch (error) {
    console.error("Error:", error.message);
    loading.value = false;
    localStorage.removeItem("authToken");
    router.replace({ name: "sign-in" });
  } finally {
    loading.value = false;
    isFetching.value = false;
  }
};

fetching();

watch(
  () => locale.value,
  async () => {
    await fetching();
  },
  { flush: "post" },
);
</script>
