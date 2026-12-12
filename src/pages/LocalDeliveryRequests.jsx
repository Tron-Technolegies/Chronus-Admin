// import { useEffect, useState } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import toast from "react-hot-toast";
// import {
//   Box,
//   Typography,
//   Table,
//   TableHead,
//   TableBody,
//   TableRow,
//   TableCell,
//   TableContainer,
//   Chip,
//   Button,
//   Dialog,
//   DialogTitle,
//   DialogContent,
//   DialogActions,
//   TextField,
//   Select,
//   MenuItem,
//   FormControl,
//   InputLabel,
//   CircularProgress,
//   IconButton,
// } from "@mui/material";
// import { IoClose } from "react-icons/io5";
// import { getLocalDeliveryRequests, getLocalDeliveryRequest, updateLocalDeliveryRequest } from "../api/api";
// import { getApiErrorMessage } from "../utils/apiError";

// // Values must match LocalDeliveryRequest.STATUS_CHOICES in the backend.
// const STATUSES = [
//   { value: "pending_confirmation", label: "Pending Confirmation", color: "#ed6c02" },
//   { value: "confirmed", label: "Confirmed", color: "#0288d1" },
//   { value: "payment_pending", label: "Payment Pending", color: "#9c27b0" },
//   { value: "paid", label: "Paid", color: "#2e7d32" },
//   { value: "rejected", label: "Rejected", color: "#c62828" },
//   { value: "cancelled", label: "Cancelled", color: "#616161" },
// ];

// const statusMeta = (value) =>
//   STATUSES.find((s) => s.value === value) || { label: value, color: "#616161" };

// function StatusChip({ value }) {
//   const meta = statusMeta(value);
//   return (
//     <Chip
//       size="small"
//       label={meta.label}
//       sx={{ bgcolor: `${meta.color}1A`, color: meta.color, fontWeight: 600 }}
//     />
//   );
// }

// const formatDate = (iso) => {
//   if (!iso) return "-";
//   const d = new Date(iso);
//   return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
// };

// const formatAmount = (value, currency) =>
//   value === null || value === undefined || value === "" ? "-" : `${currency || "AED"} ${value}`;

// const itemOptions = (item) =>
//   [
//     item.selected_size && `Size: ${item.selected_size}`,
//     item.selected_color && `Colour: ${item.selected_color}`,
//     item.frame && `Frame: ${item.frame}`,
//     item.material && `Material: ${item.material}`,
//     item.variant_sku && `SKU: ${item.variant_sku}`,
//   ]
//     .filter(Boolean)
//     .join(" • ");

// function RequestDialog({ requestId, onClose }) {
//   const queryClient = useQueryClient();

//   const { data, isLoading, isError, error } = useQuery({
//     queryKey: ["local-delivery-request", requestId],
//     queryFn: async () => (await getLocalDeliveryRequest(requestId)).data,
//     enabled: Boolean(requestId),
//     retry: false,
//   });

//   const [status, setStatus] = useState("");
//   const [charge, setCharge] = useState("");
//   const [notes, setNotes] = useState("");

//   // Fill the form whenever fresh data arrives (opening a request, or after a save)
//   useEffect(() => {
//     if (!data) return;
//     setStatus(data.status || "");
//     setCharge(data.delivery_charge ?? "");
//     setNotes(data.admin_notes || "");
//   }, [data?.id, data?.updated_at]);

//   const mutation = useMutation({
//     mutationFn: (payload) => updateLocalDeliveryRequest(requestId, payload),
//     onSuccess: () => {
//       toast.success("Request updated");
//       queryClient.invalidateQueries({ queryKey: ["local-delivery-requests"] });
//       queryClient.invalidateQueries({ queryKey: ["local-delivery-request", requestId] });
//     },
//     onError: (err) => toast.error(getApiErrorMessage(err, "Failed to update the request")),
//   });

//   const handleSave = () => {
//     const chargeText = String(charge).trim();

//     if (chargeText !== "") {
//       const n = Number(chargeText);
//       if (!Number.isFinite(n) || n < 0) {
//         toast.error("Delivery charge must be 0 or more");
//         return;
//       }
//     }

//     mutation.mutate({
//       status,
//       delivery_charge: chargeText === "" ? null : chargeText, // empty clears the charge
//       admin_notes: notes,
//     });
//   };

//   const address = data?.delivery_address || {};
//   const addressText = [
//     address.address_line_1,
//     address.address_line_2,
//     address.city,
//     address.state,
//     address.postal_code,
//     address.country,
//   ]
//     .filter((part) => part && String(part).trim())
//     .join(", ");

//   const items = Array.isArray(data?.items) ? data.items : [];

//   return (
//     <Dialog open={Boolean(requestId)} onClose={onClose} fullWidth maxWidth="md">
//       <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//         <span>Request {data?.request_id || ""}</span>
//         <IconButton size="small" onClick={onClose}>
//           <IoClose />
//         </IconButton>
//       </DialogTitle>

//       <DialogContent dividers>
//         {isLoading && (
//           <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
//             <CircularProgress size={28} />
//           </Box>
//         )}

//         {isError && (
//           <Typography color="error">
//             {getApiErrorMessage(error, "Could not load this request.")}
//           </Typography>
//         )}

//         {data && (
//           <Box sx={{ display: "grid", gap: 3 }}>
//             {/* Customer */}
//             <Box>
//               <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Customer</Typography>
//               <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1 }}>
//                 <Typography variant="body2"><strong>Name:</strong> {data.customer_name}</Typography>
//                 <Typography variant="body2"><strong>Phone:</strong> {data.phone}</Typography>
//                 <Typography variant="body2"><strong>Email:</strong> {data.email}</Typography>
//                 <Typography variant="body2"><strong>Created:</strong> {formatDate(data.created_at)}</Typography>
//               </Box>
//               <Typography variant="body2" sx={{ mt: 1 }}>
//                 <strong>Delivery address:</strong> {addressText || "-"}
//               </Typography>
//             </Box>

//             {/* Items */}
//             <Box>
//               <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Products</Typography>
//               <TableContainer sx={{ border: "1px solid #eee", borderRadius: 2 }}>
//                 <Table size="small">
//                   <TableHead>
//                     <TableRow>
//                       <TableCell>Product</TableCell>
//                       <TableCell align="right">Qty</TableCell>
//                       <TableCell align="right">Unit price</TableCell>
//                       <TableCell align="right">Total</TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {items.map((item, index) => (
//                       <TableRow key={`${item.product_id}-${index}`}>
//                         <TableCell>
//                           <Typography variant="body2">{item.product_name}</Typography>
//                           {itemOptions(item) && (
//                             <Typography variant="caption" color="textSecondary">
//                               {itemOptions(item)}
//                             </Typography>
//                           )}
//                         </TableCell>
//                         <TableCell align="right">{item.quantity}</TableCell>
//                         <TableCell align="right">{item.unit_price}</TableCell>
//                         <TableCell align="right">{item.line_total}</TableCell>
//                       </TableRow>
//                     ))}
//                     {items.length === 0 && (
//                       <TableRow>
//                         <TableCell colSpan={4} align="center">No items recorded</TableCell>
//                       </TableRow>
//                     )}
//                   </TableBody>
//                 </Table>
//               </TableContainer>

//               <Box sx={{ mt: 1.5, display: "grid", gap: 0.5, justifyContent: "end", textAlign: "right" }}>
//                 <Typography variant="body2">
//                   Subtotal: <strong>{formatAmount(data.subtotal, data.currency)}</strong>
//                 </Typography>
//                 <Typography variant="body2">
//                   Delivery charge: <strong>{formatAmount(data.delivery_charge, data.currency)}</strong>
//                 </Typography>
//               </Box>
//             </Box>

//             {/* Admin controls */}
//             <Box>
//               <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Manage request</Typography>
//               <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2, mb: 2 }}>
//                 <FormControl size="small" fullWidth>
//                   <InputLabel id="ld-status-label">Status</InputLabel>
//                   <Select
//                     labelId="ld-status-label"
//                     label="Status"
//                     value={status}
//                     onChange={(e) => setStatus(e.target.value)}
//                   >
//                     {STATUSES.map((s) => (
//                       <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
//                     ))}
//                   </Select>
//                 </FormControl>

//                 <TextField
//                   size="small"
//                   type="number"
//                   label={`Delivery charge (${data.currency || "AED"})`}
//                   value={charge}
//                   onChange={(e) => setCharge(e.target.value)}
//                   inputProps={{ min: 0, step: "0.01" }}
//                   helperText="Leave empty if not decided yet"
//                 />
//               </Box>

//               <TextField
//                 label="Admin notes"
//                 multiline
//                 minRows={3}
//                 fullWidth
//                 value={notes}
//                 onChange={(e) => setNotes(e.target.value)}
//               />
//             </Box>
//           </Box>
//         )}
//       </DialogContent>

//       <DialogActions sx={{ p: 2 }}>
//         <Button onClick={onClose} color="inherit" sx={{ textTransform: "none" }}>
//           Close
//         </Button>
//         <Button
//           onClick={handleSave}
//           variant="contained"
//           disabled={!data || mutation.isPending}
//           sx={{
//             bgcolor: "#3D1613",
//             color: "#F5F5F3",
//             textTransform: "none",
//             "&:hover": { bgcolor: "#2a0f0d" },
//           }}
//         >
//           {mutation.isPending ? "Saving..." : "Save changes"}
//         </Button>
//       </DialogActions>
//     </Dialog>
//   );
// }

// export default function LocalDeliveryRequests() {
//   const [selectedId, setSelectedId] = useState(null);
//   const [statusFilter, setStatusFilter] = useState("all");

//   const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
//     queryKey: ["local-delivery-requests"],
//     queryFn: async () => (await getLocalDeliveryRequests()).data,
//     retry: false,
//   });

//   const requests = Array.isArray(data?.requests) ? data.requests : [];
//   const visible =
//     statusFilter === "all" ? requests : requests.filter((r) => r.status === statusFilter);

//   return (
//     <Box sx={{ maxWidth: 1200, mx: "auto", p: { xs: 2, md: 4 } }}>
//       <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, gap: 2, flexWrap: "wrap" }}>
//         <Typography variant="h5" sx={{ fontFamily: "serif", fontWeight: 600 }}>
//           Local Delivery Requests
//         </Typography>

//         <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
//           <FormControl size="small" sx={{ minWidth: 200 }}>
//             <InputLabel id="ld-filter-label">Status</InputLabel>
//             <Select
//               labelId="ld-filter-label"
//               label="Status"
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//             >
//               <MenuItem value="all">All statuses</MenuItem>
//               {STATUSES.map((s) => (
//                 <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
//               ))}
//             </Select>
//           </FormControl>
//           <Button
//             variant="outlined"
//             onClick={() => refetch()}
//             disabled={isFetching}
//             sx={{ textTransform: "none", borderColor: "#3D1613", color: "#3D1613" }}
//           >
//             {isFetching ? "Refreshing..." : "Refresh"}
//           </Button>
//         </Box>
//       </Box>

//       <Box sx={{ bgcolor: "#fff", borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", overflow: "hidden" }}>
//         {isLoading && (
//           <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
//             <CircularProgress size={28} />
//           </Box>
//         )}

//         {isError && (
//           <Typography color="error" sx={{ p: 3 }}>
//             {getApiErrorMessage(error, "Could not load local delivery requests.")}
//           </Typography>
//         )}

//         {!isLoading && !isError && (
//           <TableContainer>
//             <Table>
//               <TableHead>
//                 <TableRow>
//                   <TableCell>Request ID</TableCell>
//                   <TableCell>Customer</TableCell>
//                   <TableCell>Phone</TableCell>
//                   <TableCell align="right">Subtotal</TableCell>
//                   <TableCell>Created</TableCell>
//                   <TableCell />
//                 </TableRow>
//               </TableHead>
//               <TableBody>
//                 {visible.map((r) => (
//                   <TableRow key={r.id} hover>
//                     <TableCell sx={{ fontFamily: "monospace" }}>{r.request_id}</TableCell>
//                     <TableCell>{r.customer_name}</TableCell>
//                     <TableCell>{r.phone}</TableCell>
//                     <TableCell align="right">{formatAmount(r.subtotal, r.currency)}</TableCell>
//                     <TableCell>{formatDate(r.created_at)}</TableCell>
//                     <TableCell align="right">
//                       <Button
//                         size="small"
//                         onClick={() => setSelectedId(r.id)}
//                         sx={{ textTransform: "none", color: "#3D1613" }}
//                       >
//                         View
//                       </Button>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//                 {visible.length === 0 && (
//                   <TableRow>
//                     <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
//                       No local delivery requests found.
//                     </TableCell>
//                   </TableRow>
//                 )}
//               </TableBody>
//             </Table>
//           </TableContainer>
//         )}
//       </Box>

//       {selectedId && <RequestDialog requestId={selectedId} onClose={() => setSelectedId(null)} />}
//     </Box>
//   );
// }





import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { IoClose } from "react-icons/io5";
import { getLocalDeliveryRequests, getLocalDeliveryRequest, updateLocalDeliveryRequest } from "../api/api";
import { getApiErrorMessage } from "../utils/apiError";

// Values must match LocalDeliveryRequest.STATUS_CHOICES in the backend.
const STATUSES = [
  { value: "pending_confirmation", label: "Pending Confirmation" },
  { value: "confirmed", label: "Confirmed" },
  { value: "payment_pending", label: "Payment Pending" },
  { value: "paid", label: "Paid" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const BRAND = "#3D1613";

const headSx = {
  "& th": {
    bgcolor: "#faf8f7",
    color: "#6b5f5d",
    fontSize: 12,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    whiteSpace: "nowrap",
  },
};

const formatDate = (iso) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
};

const formatAmount = (value, currency) =>
  value === null || value === undefined || value === "" ? "-" : `${currency || "AED"} ${value}`;

const itemOptions = (item) =>
  [
    item.selected_size && `Size: ${item.selected_size}`,
    item.selected_color && `Colour: ${item.selected_color}`,
    item.frame && `Frame: ${item.frame}`,
    item.material && `Material: ${item.material}`,
    item.variant_sku && `SKU: ${item.variant_sku}`,
  ]
    .filter(Boolean)
    .join(" • ");

function SectionTitle({ children }) {
  return (
    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BRAND, mb: 1.5 }}>
      {children}
    </Typography>
  );
}

function Field({ label, value, wide }) {
  return (
    <Box sx={{ minWidth: 0, gridColumn: wide ? "1 / -1" : "auto" }}>
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
        {value || "-"}
      </Typography>
    </Box>
  );
}

function RequestDialog({ requestId, onClose }) {
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["local-delivery-request", requestId],
    queryFn: async () => (await getLocalDeliveryRequest(requestId)).data,
    enabled: Boolean(requestId),
    retry: false,
  });

  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");

  // Fill the form whenever fresh data arrives (opening a request, or after a save)
  useEffect(() => {
    if (!data) return;
    setStatus(data.status || "");
    setNotes(data.admin_notes || "");
  }, [data?.id, data?.updated_at]);

  const mutation = useMutation({
    mutationFn: (payload) => updateLocalDeliveryRequest(requestId, payload),
    onSuccess: () => {
      toast.success("Request updated");
      queryClient.invalidateQueries({ queryKey: ["local-delivery-requests"] });
      queryClient.invalidateQueries({ queryKey: ["local-delivery-request", requestId] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Failed to update the request")),
  });

  const handleSave = () => mutation.mutate({ status, admin_notes: notes });

  const address = data?.delivery_address || {};
  const addressText = [
    address.address_line_1,
    address.address_line_2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ]
    .filter((part) => part && String(part).trim())
    .join(", ");

  const items = Array.isArray(data?.items) ? data.items : [];

  return (
    <Dialog
      open={Boolean(requestId)}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 3 }}>
        <span>Request {data?.request_id || ""}</span>
        <IconButton size="small" onClick={onClose} aria-label="Close">
          <IoClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ px: 3, py: 3 }}>
        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {isError && (
          <Typography color="error">
            {getApiErrorMessage(error, "Could not load this request.")}
          </Typography>
        )}

        {data && (
          <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 3 }}>
            <Box>
              <SectionTitle>Customer</SectionTitle>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
                <Field label="Name" value={data.customer_name} />
                <Field label="Phone" value={data.phone} />
                <Field label="Email" value={data.email} />
                <Field label="Created" value={formatDate(data.created_at)} />
                <Field label="Delivery address" value={addressText} wide />
              </Box>
            </Box>

            <Box>
              <SectionTitle>Products</SectionTitle>
              <TableContainer sx={{ border: "1px solid #eee", borderRadius: 2 }}>
                <Table size="small" sx={{ minWidth: 480 }}>
                  <TableHead sx={headSx}>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="right" sx={{ width: 70 }}>Qty</TableCell>
                      <TableCell align="right" sx={{ width: 130 }}>Unit price</TableCell>
                      <TableCell align="right" sx={{ width: 130 }}>Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow key={`${item.product_id}-${index}`}>
                        <TableCell>
                          <Typography variant="body2">{item.product_name}</Typography>
                          {itemOptions(item) && (
                            <Typography variant="caption" color="text.secondary">
                              {itemOptions(item)}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{item.unit_price}</TableCell>
                        <TableCell align="right">{item.line_total}</TableCell>
                      </TableRow>
                    ))}
                    {items.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center">No items recorded</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="body2" sx={{ mt: 1.5, pr: 2, textAlign: "right" }}>
                Subtotal: <strong>{formatAmount(data.subtotal, data.currency)}</strong>
              </Typography>
            </Box>

            <Box>
              <SectionTitle>Manage request</SectionTitle>
              <Box sx={{ display: "grid", gap: 2 }}>
                <FormControl size="small" sx={{ width: { xs: "100%", sm: 280 } }}>
                  <InputLabel id="ld-status-label">Status</InputLabel>
                  <Select
                    labelId="ld-status-label"
                    label="Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Admin notes"
                  multiline
                  minRows={3}
                  fullWidth
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit" sx={{ textTransform: "none" }}>
          Close
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disableElevation
          disabled={!data || mutation.isPending}
          sx={{ bgcolor: BRAND, color: "#F5F5F3", textTransform: "none", px: 3, "&:hover": { bgcolor: "#2a0f0d" } }}
        >
          {mutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function LocalDeliveryRequests() {
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["local-delivery-requests"],
    queryFn: async () => (await getLocalDeliveryRequests()).data,
    retry: false,
  });

  const requests = Array.isArray(data?.requests) ? data.requests : [];
  const visible =
    statusFilter === "all" ? requests : requests.filter((r) => r.status === statusFilter);

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h5" sx={{ fontFamily: "serif", fontWeight: 600 }}>
          Local Delivery Requests
        </Typography>

        <Box sx={{ display: "flex", gap: 1.5, alignItems: "stretch" }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="ld-filter-label">Status</InputLabel>
            <Select
              labelId="ld-filter-label"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All statuses</MenuItem>
              {STATUSES.map((s) => (
                <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            onClick={() => refetch()}
            disabled={isFetching}
            sx={{ textTransform: "none", borderColor: BRAND, color: BRAND, minWidth: 110 }}
          >
            {isFetching ? "Refreshing..." : "Refresh"}
          </Button>
        </Box>
      </Box>

      <Box sx={{ bgcolor: "#fff", borderRadius: 3, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", overflow: "hidden" }}>
        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {isError && (
          <Typography color="error" sx={{ p: 3 }}>
            {getApiErrorMessage(error, "Could not load local delivery requests.")}
          </Typography>
        )}

        {!isLoading && !isError && (
          <TableContainer>
            <Table sx={{ minWidth: 800, "& td, & th": { px: 2.5, verticalAlign: "middle" } }}>
              <TableHead sx={headSx}>
                <TableRow>
                  <TableCell>Request ID</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell align="right">Subtotal</TableCell>
                  <TableCell>Created</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visible.map((r) => (
                  <TableRow key={r.id} hover onClick={() => setSelectedId(r.id)} sx={{ cursor: "pointer" }}>
                    <TableCell sx={{ fontFamily: "monospace", whiteSpace: "nowrap" }}>{r.request_id}</TableCell>
                    <TableCell>{r.customer_name}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{r.phone}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      {formatAmount(r.subtotal, r.currency)}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDate(r.created_at)}</TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setSelectedId(r.id)}
                        sx={{
                          textTransform: "none",
                          color: BRAND,
                          borderColor: "rgba(61,22,19,0.3)",
                          borderRadius: 999,
                          px: 2,
                          "&:hover": { bgcolor: BRAND, borderColor: BRAND, color: "#fff" },
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {visible.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                      No local delivery requests found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {selectedId && <RequestDialog requestId={selectedId} onClose={() => setSelectedId(null)} />}
    </Box>
  );
}