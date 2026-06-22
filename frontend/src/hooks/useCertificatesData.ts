import { useState, useCallback } from "react";
import { initialIssuedCertificates, IssuedCertificate } from "../data/certificates";

export function useCertificatesData() {
  const [issuedCertificates, setIssuedCertificates] = useState<IssuedCertificate[]>(initialIssuedCertificates);

  const handleUpdateCertificateStatus = useCallback((
    id: string,
    status: IssuedCertificate["status"],
    issueDate?: string,
    expiryDate?: string
  ) => {
    setIssuedCertificates((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, status };
          if (issueDate) updated.issueDate = issueDate;
          if (expiryDate) updated.expiryDate = expiryDate;
          return updated;
        }
        return c;
      })
    );
  }, []);

  return {
    issuedCertificates,
    setIssuedCertificates,
    handleUpdateCertificateStatus
  };
}
