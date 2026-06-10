import { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Upload,
  Star,
  StarOff,
  Eye,
  Trash2,
  Download,
  Image as ImageIcon,
  FileText,
  Filter,
} from "lucide-react";
import { useCaseStore } from "@/store/useCaseStore";
import { formatDateTime, formatFileSize } from "@/utils/format";
import { DOCUMENT_CATEGORIES } from "@/utils/constants";
import { cn } from "@/lib/utils";
import Empty from "@/components/Empty";

type TabKey = "photos" | "documents";

export default function EvidenceCenter() {
  const { id: caseId } = useParams<{ id: string }>();
  const cases = useCaseStore((state) => state.cases);
  const surveyors = useCaseStore((state) => state.surveyors);
  const addEvidence = useCaseStore((state) => state.addEvidence);
  const updateCase = useCaseStore((state) => state.updateCase);

  const caseData = cases.find((c) => c.id === caseId);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("photos");
  const [categoryFilter, setCategoryFilter] = useState<string>("");

  if (!caseData) {
    return <Empty />;
  }

  const photos = caseData.evidences.filter((e) => e.type === "photo");
  const documents = caseData.evidences.filter((e) => e.type === "document");
  const filteredDocuments = categoryFilter
    ? documents.filter((d) => d.category === categoryFilter)
    : documents;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !caseId) return;
    Array.from(files).forEach((file) => {
      addEvidence(caseId, {
        type: "photo",
        category: "损坏照片",
        fileName: file.name,
        fileUrl: `https://picsum.photos/seed/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}/400/300`,
        fileSize: file.size,
        isKey: false,
        remark: "",
        uploadBy: "当前用户",
        uploadedAt: new Date().toISOString(),
      });
    });
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !caseId) return;
    Array.from(files).forEach((file) => {
      addEvidence(caseId, {
        type: "document",
        category: "其他单证",
        fileName: file.name,
        fileUrl: "#",
        fileSize: file.size,
        isKey: false,
        remark: "",
        uploadBy: "当前用户",
        uploadedAt: new Date().toISOString(),
      });
    });
    if (documentInputRef.current) documentInputRef.current.value = "";
  };

  const toggleKeyEvidence = (evidenceId: string) => {
    if (!caseId) return;
    const updatedEvidences = caseData.evidences.map((e) =>
      e.id === evidenceId ? { ...e, isKey: !e.isKey } : e
    );
    updateCase(caseId, { evidences: updatedEvidences });
  };

  const deleteEvidence = (evidenceId: string) => {
    if (!caseId) return;
    const updatedEvidences = caseData.evidences.filter((e) => e.id !== evidenceId);
    updateCase(caseId, { evidences: updatedEvidences });
  };

  const updateDocumentCategory = (evidenceId: string, category: string) => {
    if (!caseId) return;
    const updatedEvidences = caseData.evidences.map((e) =>
      e.id === evidenceId ? { ...e, category } : e
    );
    updateCase(caseId, { evidences: updatedEvidences });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">证据中心</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <ImageIcon className="w-4 h-4" />
          <span>照片 {photos.length} 张</span>
          <span className="mx-2">|</span>
          <FileText className="w-4 h-4" />
          <span>单证 {documents.length} 份</span>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab("photos")}
            className={cn(
              "pb-3 px-1 text-sm font-medium border-b-2 transition-colors",
              activeTab === "photos"
                ? "border-ocean-600 text-ocean-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              照片墙
            </div>
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={cn(
              "pb-3 px-1 text-sm font-medium border-b-2 transition-colors",
              activeTab === "documents"
                ? "border-ocean-600 text-ocean-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            )}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              单证管理
            </div>
          </button>
        </nav>
      </div>

      {activeTab === "photos" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div />
            <div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <button
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-ocean-600 text-white text-sm font-medium rounded-lg hover:bg-ocean-700 transition-colors"
              >
                <Upload className="w-4 h-4" />
                上传照片
              </button>
            </div>
          </div>

          {photos.length === 0 ? (
            <div className="py-16">
              <Empty />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[4/3] bg-gray-100">
                    <img
                      src={`https://picsum.photos/seed/${photo.id}/400/300`}
                      alt={photo.fileName}
                      className="w-full h-full object-cover"
                    />
                    {photo.isKey && (
                      <div className="absolute top-2 left-2">
                        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex gap-2">
                        <button className="p-2 bg-white/90 rounded-lg hover:bg-white transition-colors">
                          <Eye className="w-4 h-4 text-gray-700" />
                        </button>
                        <button
                          onClick={() => toggleKeyEvidence(photo.id)}
                          className="p-2 bg-white/90 rounded-lg hover:bg-white transition-colors"
                        >
                          {photo.isKey ? (
                            <StarOff className="w-4 h-4 text-gray-700" />
                          ) : (
                            <Star className="w-4 h-4 text-gray-700" />
                          )}
                        </button>
                        <button
                          onClick={() => deleteEvidence(photo.id)}
                          className="p-2 bg-white/90 rounded-lg hover:bg-white transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {photo.fileName}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {formatDateTime(photo.uploadedAt)}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatFileSize(photo.fileSize)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "documents" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
              >
                <option value="">全部分类</option>
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <input
                ref={documentInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleDocumentUpload}
              />
              <button
                onClick={() => documentInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-ocean-600 text-white text-sm font-medium rounded-lg hover:bg-ocean-700 transition-colors"
              >
                <Upload className="w-4 h-4" />
                上传单证
              </button>
            </div>
          </div>

          {filteredDocuments.length === 0 ? (
            <div className="py-16">
              <Empty />
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      文件名
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      分类
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      大小
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      上传人
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      上传时间
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900">
                            {doc.fileName}
                          </span>
                          {doc.isKey && (
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={doc.category}
                          onChange={(e) =>
                            updateDocumentCategory(doc.id, e.target.value)
                          }
                          className="px-2 py-1 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-ocean-500 focus:border-transparent"
                        >
                          {DOCUMENT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formatFileSize(doc.fileSize)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {doc.uploadBy}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formatDateTime(doc.uploadedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 text-gray-400 hover:text-ocean-600 hover:bg-ocean-50 rounded transition-colors">
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleKeyEvidence(doc.id)}
                            className={cn(
                              "p-1.5 rounded transition-colors",
                              doc.isKey
                                ? "text-yellow-500 hover:bg-yellow-50"
                                : "text-gray-400 hover:text-yellow-500 hover:bg-yellow-50"
                            )}
                          >
                            {doc.isKey ? (
                              <Star className="w-4 h-4 fill-yellow-400" />
                            ) : (
                              <Star className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => deleteEvidence(doc.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
