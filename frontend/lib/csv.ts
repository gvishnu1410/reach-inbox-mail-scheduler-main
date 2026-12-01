import Papa from 'papaparse';
import { CSVEmail } from './types';

export const parseEmailsCSV = (file: File): Promise<CSVEmail[]> => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: false,
            skipEmptyLines: true,
            complete: (results) => {
                const rows = results.data as string[][];
                if (rows.length === 0) return resolve([]);

                let emailRows: CSVEmail[] = [];

                const firstRow = rows[0];
                const firstRowHasEmail = firstRow.some(cell => String(cell).includes('@'));

                const startIndex = firstRowHasEmail ? 0 : 1;
                const headers = !firstRowHasEmail ? firstRow.map(h => String(h).toLowerCase()) : [];

                const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

                for (let i = startIndex; i < rows.length; i++) {
                    const row = rows[i];
                    let to = "";

                    if (headers.length > 0) {
                        const emailIdx = headers.findIndex(h => h.includes('to') || h.includes('email') || h.includes('recipient') || h.includes('contact'));
                        if (emailIdx !== -1) to = row[emailIdx];
                    }

                    if (!to) {
                        to = row.find(cell => String(cell).includes('@')) || "";
                    }

                    if (to && emailRegex.test(String(to).trim())) {
                        emailRows.push({
                            to: String(to).trim().toLowerCase(),
                            subject: "",
                            body: "",
                        });
                    }
                }

                const uniqueEmails = Array.from(new Set(emailRows.map(e => e.to)))
                    .map(to => emailRows.find(e => e.to === to)!);

                resolve(uniqueEmails);
            },
            error: (error) => {
                reject(error);
            },
        });
    });
};
