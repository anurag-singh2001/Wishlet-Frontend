import { svgDataUri } from "./drawings/svg";

/** Stands in for the photo in the builder, so the photo shapes can be tried before one is added. */
export const SAMPLE_PHOTO = svgDataUri(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#2a9d8f"/><stop offset="1" stop-color="#bfe8d8"/></linearGradient></defs><path fill="url(#g)" d="M0 0h400v400H0z"/><circle cx="300" cy="95" r="42" fill="#fff3c4"/><path d="M0 290 110 170l90 90 80-70 120 110v110H0z" fill="#1f7a70"/><path d="M0 330q200-60 400 0v70H0z" fill="#145a53"/><g fill="#0c3b37"><circle cx="170" cy="222" r="24"/><path d="M130 340q0-88 40-88t40 88z"/><circle cx="232" cy="232" r="22"/><path d="M196 342q0-82 37-82t37 82z"/></g></svg>',
);
