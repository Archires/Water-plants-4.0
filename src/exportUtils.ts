import { AppState } from '../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToExcel = (state: AppState) => {
  const mainData = state.mainSlots
    .filter(s => s.assignedTeacherId !== null)
    .map(s => {
      const teacher = state.mainTeachers.find(t => t.id === s.assignedTeacherId);
      return {
        'Khu vực': 'Lịch chính',
        'Họ và tên': teacher?.originalName || '',
        'Tên hiển thị': teacher?.displayName || '',
        'Ngày trực': s.dateLabel,
        'Giờ trực': '08:00 - 09:00'
      };
    });

  const specialData = state.specialSlots
    .filter(s => s.assignedTeacherId !== null)
    .map(s => {
      const teacher = state.specialTeachers.find(t => t.id === s.assignedTeacherId);
      return {
        'Khu vực': 'Đặc biệt (14-18)',
        'Họ và tên': teacher?.originalName || '',
        'Tên hiển thị': teacher?.displayName || '',
        'Ngày trực': s.dateLabel,
        'Giờ trực': '08:00 - 09:00'
      };
    });

  const allData = [...mainData, ...specialData];
  
  if(allData.length === 0) {
      alert('Không có dữ liệu để xuất');
      return;
  }

  const worksheet = XLSX.utils.json_to_sheet(allData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Lịch Trực');
  XLSX.writeFile(workbook, 'Lich_Truc_Trường_Mường_Men.xlsx');
};

export const exportToPDF = async (elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    
    // A4 dimensions in mm (210 x 297)
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = pdfHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pdf.internal.pageSize.getHeight();

    // Handling multiple pages if it goes beyond one page
    while (heightLeft >= 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();
    }

    pdf.save('Lich_Truc_Trường_Mường_Men.pdf');
  } catch (error) {
    console.error('Lỗi khi xuất PDF: ', error);
  }
};
