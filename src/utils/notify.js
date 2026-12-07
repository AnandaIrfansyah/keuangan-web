import Swal from "sweetalert2";

const Toast = Swal.mixin({
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
});

export const toast = {
  success: (title) => Toast.fire({ icon: "success", title }),
  error: (title) => Toast.fire({ icon: "error", title }),
};

export async function confirmDelete(text) {
  const result = await Swal.fire({
    title: "Hapus data?",
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#b91c1c",
    reverseButtons: true,
  });

  return result.isConfirmed;
}