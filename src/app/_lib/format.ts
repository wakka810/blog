import dayjs from "dayjs";

export const formatDate = (iso: string): string =>
  dayjs(iso).format("YYYY-MM-DD");

export const formatDateTime = (iso: string): string =>
  dayjs(iso).format("YYYY-MM-DD HH:mm");
