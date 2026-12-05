import axios from "axios";
import Cookies from "universal-cookie";

const cookies = new Cookies();

function auth() {
  return {
    headers: {
      "Content-type": "application/json",
      Authorization: `Bearer ${cookies.get("ddAdminToken")}`,
    },
  };
}

function url() {
  return `${process.env.REACT_APP_BASE_URL}/production/products`;
}

export async function listProductionProducts() {
  const { data } = await axios.get(url(), auth());
  return data.data || [];
}

export async function createProductionProduct(body) {
  const { data } = await axios.post(url(), body, auth());
  return data;
}

export async function updateProductionProduct(id, body) {
  const { data } = await axios.put(`${url()}/${id}`, body, auth());
  return data;
}

export async function deleteProductionProduct(id) {
  const { data } = await axios.delete(`${url()}/${id}`, auth());
  return data;
}
