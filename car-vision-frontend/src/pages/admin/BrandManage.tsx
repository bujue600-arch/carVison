import { useState, useEffect } from 'react'
import {
  Table, Button, Modal, Form, Input, Space, Popconfirm, Image, Upload, message,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { getBrands, createBrand, updateBrand, deleteBrand, uploadImage } from '@/services/car'
import type { Brand } from '@/types'
import type { UploadFile, RcFile } from 'antd/es/upload'

const BrandManage = () => {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [form] = Form.useForm()
  const [logoFileList, setLogoFileList] = useState<UploadFile[]>([])
  const [submitting, setSubmitting] = useState(false)

  const fetchBrands = async () => {
    setLoading(true)
    try {
      const data = await getBrands()
      setBrands(data)
    } catch {
      message.error('获取品牌列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBrands()
  }, [])

  const handleAdd = () => {
    setEditingBrand(null)
    form.resetFields()
    setLogoFileList([])
    setModalOpen(true)
  }

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand)
    form.setFieldsValue({ name: brand.name, country: brand.country })
    if (brand.logo) {
      setLogoFileList([{ uid: '-1', name: 'Logo', status: 'done', url: brand.logo }])
    } else {
      setLogoFileList([])
    }
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteBrand(id)
      message.success('删除成功')
      fetchBrands()
    } catch (err: any) {
      message.error(err.response?.data?.message || '删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      // 处理 Logo
      let logo = editingBrand?.logo || null
      if (logoFileList.length > 0) {
        const file = logoFileList[0]
        if (file.originFileObj) {
          const uploadRes = await uploadImage(file.originFileObj as RcFile)
          logo = uploadRes.url
        } else if (file.url) {
          logo = file.url
        }
      } else {
        logo = null
      }

      const data = { ...values, logo }

      if (editingBrand) {
        await updateBrand(editingBrand.id, data)
      } else {
        await createBrand(data)
      }

      message.success(editingBrand ? '更新成功' : '创建成功')
      setModalOpen(false)
      fetchBrands()
    } catch (err: any) {
      if (err.errorFields) return
      message.error(err.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const columns = [
    {
      title: 'Logo',
      dataIndex: 'logo',
      key: 'logo',
      width: 80,
      render: (url: string | null) =>
        url ? (
          <Image
            src={url}
            width={48}
            height={48}
            style={{ objectFit: 'contain', borderRadius: 4 }}
            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/+F/PQAJhAN4kGk5RAAAAABJRU5ErkJggg=="
            preview={false}
          />
        ) : (
          <div
            className="w-12 h-12 rounded flex items-center justify-center text-xs text-[#595959]"
            style={{ background: '#262626' }}
          >
            无Logo
          </div>
        ),
    },
    {
      title: '品牌名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '国家',
      dataIndex: 'country',
      key: 'country',
      render: (text: string | null) => text || '-',
    },
    {
      title: '车型数量',
      key: 'carCount',
      render: (_: any, record: Brand) => record._count?.cars || 0,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: any, record: Brand) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定删除此品牌？如有关联车型将无法删除。"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg text-[#F5F5F5]">品牌管理</h3>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增品牌
        </Button>
      </div>

      {/* 表格 */}
      <Table
        columns={columns}
        dataSource={brands}
        rowKey="id"
        loading={loading}
        pagination={false}
        style={{ background: '#1A1A1A', borderRadius: 12 }}
      />

      {/* 品牌表单弹窗 */}
      <Modal
        title={editingBrand ? '编辑品牌' : '新增品牌'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={submitting}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="品牌名称" rules={[{ required: true, message: '请输入品牌名称' }]}>
            <Input placeholder="例如：特斯拉" />
          </Form.Item>
          <Form.Item name="country" label="国家">
            <Input placeholder="例如：美国" />
          </Form.Item>
          <Form.Item label="品牌Logo">
            <Upload
              listType="picture-card"
              fileList={logoFileList}
              maxCount={1}
              beforeUpload={() => false}
              onChange={({ fileList }) => setLogoFileList(fileList)}
              onRemove={() => setLogoFileList([])}
            >
              {logoFileList.length < 1 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传</div>
                </div>
              )}
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default BrandManage
