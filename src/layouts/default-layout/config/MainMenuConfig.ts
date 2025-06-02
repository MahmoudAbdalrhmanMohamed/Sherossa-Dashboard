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
    sectionTitle: "campanies",
    route: "/campanies",
    keenthemesIcon: "abstract-12",
    bootstrapIcon: "abstract-12",
    pages: [
      {
        heading: "campanies",
        route: "/apps/campanies/all",
      },
      {
        heading: "addcampanies",
        route: "/apps/campanies/add",
      },
    ],
  },
  // {
  //   sectionTitle: "categories",
  //   route: "/categories",
  //   keenthemesIcon: "abstract-39",
  //   bootstrapIcon: "abstract-39",
  //   pages: [
  //     {
  //       heading: "categories",
  //       route: "/apps/categories/all",
  //     },
  //     {
  //       heading: "addcategories",
  //       route: "/apps/categories/add",
  //     },
  //   ],
  // },
  // {
  //   sectionTitle: "thickness",
  //   route: "/capacities",
  //   keenthemesIcon: "abstract-43",
  //   bootstrapIcon: "abstract-43",
  //   pages: [
  //     {
  //       heading: "thickness",
  //       route: "/apps/capacities/all",
  //     },
  //     {
  //       heading: "addthickness",
  //       route: "/apps/capacities/add",
  //     },
  //   ],
  // },
  {
    sectionTitle: "shampoos_oil_condtional_cream",
    route: "/shampoos",
    keenthemesIcon: "abstract-31",
    bootstrapIcon: "abstract-31",
    pages: [
      {
        sectionTitle: "shampoos_condtional",
        route: "/shampoos",
        keenthemesIcon: "abstract-16",
        sub: [
          {
            heading: "shampoos_condtional",
            route: "/apps/shampoos/all",
          },
          {
            heading: "add_shampoos_condtional",
            route: "/apps/shampoos/add",
          },
        ],
      },
      {
        sectionTitle: "oil_cream",
        route: "/moisturizers",
        keenthemesIcon: "abstract-16",
        sub: [
          {
            heading: "oil_cream",
            route: "/apps/moisturizers/all",
          },
          {
            heading: "add_oil_cream",
            route: "/apps/moisturizers/add",
          },
        ],
      },
    ],
  },
  {
    sectionTitle: "hairtypes",
    route: "/hairtypes",
    keenthemesIcon: "abstract-24",
    bootstrapIcon: "abstract-24",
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
    heading: "feedbacks",
    route: "/apps/feedbacks/all",
    keenthemesIcon: "abstract-32",
    bootstrapIcon: "abstract-32",
  },
  {
    heading: "users",
    route: "/users/users",
    keenthemesIcon: "abstract-28",
    bootstrapIcon: "abstract-27",
  },
  {
    sectionTitle: "admins",
    route: "/admins",
    keenthemesIcon: "abstract-17",
    bootstrapIcon: "abstract-17",
    pages: [
      {
        sectionTitle: "admins",
        route: "/admins",
        keenthemesIcon: "abstract-16",
        sub: [
          {
            heading: "Admins",
            route: "/apps/admins/all",
          },
          {
            heading: "Roles",
            route: "/apps/roles/all",
          },
          {
            heading: "addAdmins",
            route: "/apps/admins/addAdmins",
          },
          {
            heading: "addRole",
            route: "/apps/admins/addRole",
          },
        ],
      },
    ],
  },
];

export default MainMenuConfig;
