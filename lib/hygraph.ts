import { GraphQLClient, gql } from "graphql-request";
import type { Product, SiteData } from "./types";

const endpoint = import.meta.env.VITE_HYGRAPH_ENDPOINT as string | undefined;
export const hygraphClient = endpoint
  ? new GraphQLClient(endpoint, {})
  : null;

const SITE_QUERY = gql`
  query SiteQuery {
    items(first: 100) {
      date
      id
      category
      embedPlayer
      images {
        images {
          url
          height
          width
        }
        cols
      }
      events {
        ... on Event {
          id
          name
          link
          description
          startDate
          endDate
          category
          place
          images {
            images {
              url
            }
            cols
          }
        }
      }
      description {
        html
      }
      name
      slug
    }
    abouts {
      links
      images {
        images {
          url
        }
      }
      description {
        html
      }
      events(first: 100) {
        id
        link
        startDate
        endDate
        description
        name
        place
        category
      }
    }
  }
`;

export async function fetchSiteData(): Promise<SiteData> {
  if (!hygraphClient) {
    // Fallback to empty data when Hygraph is not configured
    return { items: [], abouts: [] };
  }
  const data = hygraphClient.request<SiteData>(SITE_QUERY);
  return data;
}

const PRODUCTS_QUERY = gql`
  query Products {
    products(first: 100) {
      name
      createdAt
      price
      slug
      createdAt
      description {
        html
      }
      embedPlayer
      images {
        cols
        images {
          url
        }
      }
    }
  }
`;

export async function fetchProducts(): Promise<Product[]> {
  if (!hygraphClient) return [];
  const data = await hygraphClient.request<{ products: Product[] }>(PRODUCTS_QUERY);
  return data.products;
}
