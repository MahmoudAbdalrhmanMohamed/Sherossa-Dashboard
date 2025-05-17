import type { MenuItem } from "@/layouts/default-layout/config/types";

const MainMenuConfig: Array<MenuItem> = [
  {
    heading: "dashboard",
    route: "/dashboard",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
  },

  {
    sectionTitle: "tips",
    route: "/tips",
    keenthemesIcon: "abstract-37",
    bootstrapIcon: "abstract-37",
    pages: [
      {
        heading: "tips",
        route: "/apps/tips/all",
      },
      {
        heading: "addtips",
        route: "/apps/tips/add",
      },
    ],
  },
  
  {
    sectionTitle: "categories",
    route: "/categories",
    keenthemesIcon: "abstract-39",
    bootstrapIcon: "abstract-39",
    pages: [
      {
        heading: "categories",
        route: "/apps/categories/all",
      },
      {
        heading: "addcategories",
        route: "/apps/categories/add",
      },
    ],
  },
  {
    sectionTitle: "capacities",
    route: "/capacities",
    keenthemesIcon: "abstract-43",
    bootstrapIcon: "abstract-43",
    pages: [
      {
        heading: "capacities",
        route: "/apps/capacities/all",
      },
      {
        heading: "addcapacities",
        route: "/apps/capacities/add",
      },
    ],
  },
  {
    sectionTitle: "shampoos_oil_condtional_cream",
    route: "/shampoos",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
    pages: [
      {
        heading: "shampoos",
        route: "/apps/shampoos/all",
      },
      {
        heading: "addshampoos",
        route: "/apps/shampoos/add",
      },
    ],
  },
  {
    sectionTitle: "hairtypes",
    route: "/hairtypes",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
    pages: [
      {
        heading: "hairtypes",
        route: "/apps/hairtypes/all",
      },
      {
        heading: "addhairtypes",
        route: "/apps/hairtypes/add",
      },
    ],
  },

  {
    heading: "users",
    route: "/users/users",
    keenthemesIcon: "abstract-28",
    bootstrapIcon: "abstract-27",
    sub: [
      {
        heading: "Users",
        route: "/users/users",
      },
    ],
  },
  // {
  //   sectionTitle: "admins",
  //   route: "/admins",
  //   keenthemesIcon: "abstract-17",
  //   bootstrapIcon: "abstract-17",
  //   pages: [
  //     {
  //       sectionTitle: "admins",
  //       route: "/admins",
  //       keenthemesIcon: "abstract-16",
  //       sub: [
  //         {
  //           heading: "Admins",
  //           route: "/apps/admins/all",
  //         },
  //         {
  //           heading: "Roles",
  //           route: "/apps/roles/all",
  //         },
  //         {
  //           heading: "addAdmins",
  //           route: "/apps/admins/addAdmins",
  //         },
  //         {
  //           heading: "addRole",
  //           route: "/apps/admins/addRole",
  //         },
  //       ],
  //     },
  //   ],
  // },
];

export default MainMenuConfig;
