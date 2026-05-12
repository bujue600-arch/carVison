import { useState, useEffect } from 'react'
import {
  Modal, Form, Input, InputNumber, Select, Switch, Button, Space, ColorPicker, Upload, message, Divider, Row, Col,
} from 'antd'
import { PlusOutlined, MinusCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { createCar, updateCar, uploadImage } from '@/services/car'
import type { Car, Brand, CarColor } from '@/types'
import { categoryLabels } from '@/types'
import type { UploadFile, RcFile } from 'antd/es/upload'

const { TextArea } = Input

interface CarFormProps {
  open: boolean
  car: Car | null
  brands: Brand[]
  onClose: (refresh?: boolean) => void
}

const CarForm = ({ open, car, brands, onClose }: CarFormProps) => {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const [category, setCategory] = useState<string>('SEDAN')
  const [coverFileList, setCoverFileList] = useState<UploadFile[]>([])
  const [imageFileList, setImageFileList] = useState<UploadFile[]>([])

  const isEdit = !!car

  useEffect(() => {
    if (open) {
      if (car) {
        // 编辑模式：填充表单
        form.setFieldsValue({
          ...car,
          priceMin: car.priceMin ? Number(car.priceMin) : undefined,
          priceMax: car.priceMax ? Number(car.priceMax) : undefined,
          acceleration: car.acceleration ? Number(car.acceleration) : undefined,
          batteryCapacity: car.batteryCapacity ? Number(car.batteryCapacity) : undefined,
          colors: car.colors?.map((c) => ({ name: c.name, hexCode: c.hexCode })) || [],
        })
        setCategory(car.category)
        if (car.coverImage) {
          setCoverFileList([{ uid: '-1', name: '封面图', status: 'done', url: car.coverImage }])
        } else {
          setCoverFileList([])
        }
        if (car.images && car.images.length > 0) {
          setImageFileList(
            car.images.map((url, i) => ({ uid: `-${i}`, name: `图片${i + 1}`, status: 'done', url }))
          )
        } else {
          setImageFileList([])
        }
      } else {
        form.resetFields()
        setCategory('SEDAN')
        setCoverFileList([])
        setImageFileList([])
      }
    }
  }, [open, car, form])

  const handleUpload = async (file: RcFile): Promise<string | null> => {
    try {
      const res = await uploadImage(file)
      return res.url
    } catch {
      message.error('上传失败')
    }
    return null
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)

      // 处理封面图
      let coverImage = car?.coverImage || null
      if (coverFileList.length > 0) {
        const file = coverFileList[0]
        if (file.originFileObj) {
          coverImage = await handleUpload(file.originFileObj as RcFile)
        } else if (file.url) {
          coverImage = file.url
        }
      } else {
        coverImage = null
      }

      // 处理详情图
      const images: string[] = []
      for (const file of imageFileList) {
        if (file.originFileObj) {
          const url = await handleUpload(file.originFileObj as RcFile)
          if (url) images.push(url)
        } else if (file.url) {
          images.push(file.url)
        }
      }

      // 处理颜色
      const colors: Partial<CarColor>[] = (values.colors || []).map((c: any) => {
        let hexCode = c.hexCode
        if (typeof hexCode === 'object' && hexCode.toHexString) {
          hexCode = hexCode.toHexString()
        }
        return { name: c.name, hexCode }
      })

      // 构建提交数据
      const data = {
        ...values,
        coverImage,
        images,
        colors,
      }
      // 移除表单中不需要的字段
      delete data.colors

      if (isEdit && car) {
        await updateCar(car.id, { ...data, colors })
      } else {
        await createCar({ ...data, colors })
      }

      message.success(isEdit ? '更新成功' : '创建成功')
      onClose(true)
    } catch (err: any) {
      if (err.errorFields) return // 表单验证失败
      message.error(err.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const categoryOptions = Object.entries(categoryLabels).map(([value, label]) => ({
    value,
    label,
  }))

  return (
    <Modal
      title={isEdit ? '编辑车型' : '新增车型'}
      open={open}
      onCancel={() => onClose()}
      onOk={handleSubmit}
      confirmLoading={submitting}
      width={800}
      destroyOnClose
    >
      <Form form={form} layout="vertical" initialValues={{ isFeatured: false, status: 'ACTIVE' }}>
        {/* 基本信息 */}
        <Divider orientation="left">基本信息</Divider>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="name" label="车型名称" rules={[{ required: true, message: '请输入车型名称' }]}>
              <Input placeholder="例如：Model 3" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="brandId" label="品牌" rules={[{ required: true, message: '请选择品牌' }]}>
              <Select
                placeholder="选择品牌"
                options={brands.map((b) => ({ value: b.id, label: b.name }))}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="category" label="分类" rules={[{ required: true }]}>
              <Select
                options={categoryOptions}
                onChange={(val) => setCategory(val)}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="year" label="年款">
              <InputNumber style={{ width: '100%' }} placeholder="2024" min={2000} max={2030} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="priceMin" label="最低价(万)">
              <InputNumber style={{ width: '100%' }} min={0} step={0.01} />
            </Form.Item>
          </Col>
          <Col span={4}>
            <Form.Item name="priceMax" label="最高价(万)">
              <InputNumber style={{ width: '100%' }} min={0} step={0.01} />
            </Form.Item>
          </Col>
        </Row>

        {/* 动力参数 */}
        <Divider orientation="left">动力参数</Divider>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="engine" label="发动机">
              <Input placeholder="例如：2.0T" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="horsepower" label="马力(PS)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="torque" label="扭矩(N·m)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="acceleration" label="0-100加速(s)">
              <InputNumber style={{ width: '100%' }} min={0} step={0.1} />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="topSpeed" label="最高时速(km/h)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
        </Row>

        {/* 续航参数（新能源） */}
        {category === 'NEW_ENERGY' && (
          <>
            <Divider orientation="left">续航参数</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="rangeKm" label="续航里程(km)">
                  <InputNumber style={{ width: '100%' }} min={0} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="batteryCapacity" label="电池容量(kWh)">
                  <InputNumber style={{ width: '100%' }} min={0} step={0.1} />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}

        {/* 尺寸参数 */}
        <Divider orientation="left">尺寸参数</Divider>
        <Row gutter={16}>
          <Col span={6}>
            <Form.Item name="wheelbase" label="轴距(mm)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="length" label="长(mm)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="width" label="宽(mm)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item name="height" label="高(mm)">
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
        </Row>

        {/* 图片上传 */}
        <Divider orientation="left">图片</Divider>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="封面图">
              <Upload
                listType="picture-card"
                fileList={coverFileList}
                maxCount={1}
                beforeUpload={() => false}
                onChange={({ fileList }) => setCoverFileList(fileList)}
                onRemove={() => setCoverFileList([])}
              >
                {coverFileList.length < 1 && (
                  <div>
                    <UploadOutlined />
                    <div style={{ marginTop: 8 }}>上传</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item label="详情图">
              <Upload
                listType="picture-card"
                fileList={imageFileList}
                multiple
                beforeUpload={() => false}
                onChange={({ fileList }) => setImageFileList(fileList)}
              >
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传</div>
                </div>
              </Upload>
            </Form.Item>
          </Col>
        </Row>

        {/* 颜色配置 */}
        <Divider orientation="left">颜色配置</Divider>
        <Form.List name="colors">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <Space key={key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
                  <Form.Item
                    {...restField}
                    name={[name, 'name']}
                    rules={[{ required: true, message: '请输入颜色名称' }]}
                  >
                    <Input placeholder="颜色名称" style={{ width: 120 }} />
                  </Form.Item>
                  <Form.Item
                    {...restField}
                    name={[name, 'hexCode']}
                    rules={[{ required: true, message: '请选择颜色' }]}
                  >
                    <ColorPicker />
                  </Form.Item>
                  <MinusCircleOutlined onClick={() => remove(name)} style={{ color: '#FF4D4F' }} />
                </Space>
              ))}
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                添加颜色
              </Button>
            </>
          )}
        </Form.List>

        {/* 其他设置 */}
        <Divider orientation="left">其他设置</Divider>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="isFeatured" label="推荐车型" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="status" label="状态">
              <Select
                options={[
                  { value: 'ACTIVE', label: '上架' },
                  { value: 'INACTIVE', label: '下架' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="modelUrl" label="3D模型URL">
              <Input placeholder="模型文件地址" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="description" label="车型描述">
          <TextArea rows={4} placeholder="输入车型描述..." />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default CarForm
