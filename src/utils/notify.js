import Swal from "sweetalert2";

const darkTheme = {
  background: "#1c1c1c",     
  color: "#fafafa",          
  confirmButtonColor: "#f59e0b", 
  cancelButtonColor: "#333333",  
};

const Toast = Swal.mixin({
  toast: true,
  position: "top",       
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: "#1c1c1c",
  color: "#fafafa",
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  }
});

export const toast = {
  success: (title) => Toast.fire({ icon: "success", title }),
  error: (title) => Toast.fire({ icon: "error", title }),
};

export async function confirmDelete(text) {
  const result = await Swal.fire({
    ...darkTheme,
    title: "Hapus data?",
    text,
    icon: "warning",
    iconColor: "#ef4444",       
    showCancelButton: true,
    confirmButtonText: "Ya, hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#ef4444", 
    reverseButtons: true,
  });

  return result.isConfirmed;
}